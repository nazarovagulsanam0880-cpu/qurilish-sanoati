import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import type {
  MissionBundle,
  FactoryLocationQuestion,
  ChainMatchingQuestion,
  OddFactorOutQuestion,
  LogisticsCaseQuestion,
  ClusterMissionQuestion,
} from './src/types/simulator.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '64kb' }));

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

const GEO_SCENARIO_THEMES = [
  "O'zbekistonning tog'oldi hududlari (Ohangaron, Navoiy, Qizilqum, Surxondaryo) va xalqaro tajriba misolida",
  "Farg'ona vodiysi, Zarafshon vohasi hamda yirik shaharlar atrofida urbanizatsiya sur'atlari oshayotgan sharoitda",
  "Markaziy Osiyoning mineral resurslar zaxirasi, transchegaraviy temir yo'l yo'laklari va ekologik me'yorlar asosida",
  "Zamonaviy energiya tejamkor qurilish texnologiyalari (bazalt tolasi, gazobeton, klinker-sement, shisha) ishlab chiqarish misolida",
  "Qishloq va shahar infratuzilmasini modernizatsiya qilish, og'ir yuk tashish tannarxini pasaytirish va mahalliy xomashyodan foydalanish bo'yicha",
];

// Individual schemas for ultra-fast parallel generation
const startMissionSchema = {
  type: Type.OBJECT,
  required: ['missionTitle', 'regionContext', 'factoryLocation'],
  properties: {
    missionTitle: {
      type: Type.STRING,
      description: "Simulyator missiyasining o'zbek tilidagi qisqa va mazmunli sarlavhasi.",
    },
    regionContext: {
      type: Type.STRING,
      description: "Missiya hududi va sanoat yo'nalishi haqida 1 jumlalik qisqa tavsif.",
    },
    factoryLocation: {
      type: Type.OBJECT,
      required: [
        'title',
        'scenario',
        'factoryType',
        'mapFeatures',
        'zones',
        'correctZoneId',
        'partialZoneId',
        'explanation',
      ],
      properties: {
        title: { type: Type.STRING },
        scenario: {
          type: Type.STRING,
          description: "Zavod joylashtirish bo'yicha mantiqiy geografik vaziyat (2-3 gap).",
        },
        factoryType: {
          type: Type.STRING,
          description: "Masalan: Yirik sement zavodi, Kvars oyna kombinati yoki Gipsokarton korxonasi.",
        },
        mapFeatures: {
          type: Type.OBJECT,
          required: ['mountainLabel', 'riverLabel', 'railwayLabel', 'quarryLabel', 'cityLabel', 'powerLabel'],
          properties: {
            mountainLabel: { type: Type.STRING },
            riverLabel: { type: Type.STRING },
            railwayLabel: { type: Type.STRING },
            quarryLabel: { type: Type.STRING },
            cityLabel: { type: Type.STRING },
            powerLabel: { type: Type.STRING },
          },
        },
        zones: {
          type: Type.ARRAY,
          description: "Aynan 4 ta nomzod hudud (A, B, C, D).",
          items: {
            type: Type.OBJECT,
            required: ['id', 'name', 'x', 'y', 'rawMaterialAccess', 'transportAccess', 'energyAndMarket', 'riskNote'],
            properties: {
              id: { type: Type.STRING, description: "Faqat A, B, C yoki D" },
              name: { type: Type.STRING },
              x: { type: Type.INTEGER, description: "Xarita X koordinatasi 18 dan 82 gacha" },
              y: { type: Type.INTEGER, description: "Xarita Y koordinatasi 18 dan 82 gacha" },
              rawMaterialAccess: { type: Type.STRING },
              transportAccess: { type: Type.STRING },
              energyAndMarket: { type: Type.STRING },
              riskNote: { type: Type.STRING },
            },
          },
        },
        correctZoneId: { type: Type.STRING, description: "Eng maqbul zona IDsi: A, B, C yoki D" },
        partialZoneId: { type: Type.STRING, description: "Ikkinchi darajali maqbul zona IDsi (correctZoneId dan farqli)" },
        explanation: { type: Type.STRING, description: "Nima uchun bunday? Geografik va iqtisodiy tushuntirish." },
      },
    },
  },
};

const chainMatchingSchema = {
  type: Type.OBJECT,
  required: ['title', 'scenario', 'pairs', 'explanation'],
  properties: {
    title: { type: Type.STRING },
    scenario: { type: Type.STRING },
    pairs: {
      type: Type.ARRAY,
      description: "Aynan 4 ta noyob xomashyo va tayyor qurilish materiali juftligi.",
      items: {
        type: Type.OBJECT,
        required: ['id', 'rawMaterial', 'rawDetail', 'product', 'productDetail'],
        properties: {
          id: { type: Type.STRING },
          rawMaterial: { type: Type.STRING },
          rawDetail: { type: Type.STRING, description: "Qisqa geografik yoki kimyoviy xususiyati" },
          product: { type: Type.STRING },
          productDetail: { type: Type.STRING, description: "Qurilishdagi qo'llanilishi" },
        },
      },
    },
    explanation: { type: Type.STRING },
  },
};

const oddFactorSchema = {
  type: Type.OBJECT,
  required: ['title', 'scenario', 'targetIndustry', 'factors', 'oddFactorId', 'explanation'],
  properties: {
    title: { type: Type.STRING },
    scenario: { type: Type.STRING },
    targetIndustry: { type: Type.STRING },
    factors: {
      type: Type.ARRAY,
      description: "Aynan 5 ta joylashuv omili. 4 tasi muhim, 1 tasi ortiqcha yoki xato.",
      items: {
        type: Type.OBJECT,
        required: ['id', 'label', 'category', 'description'],
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          category: { type: Type.STRING, description: "Masalan: Xomashyo, Transport, Energiya, Iste'mol, Iqlim" },
          description: { type: Type.STRING },
        },
      },
    },
    oddFactorId: { type: Type.STRING, description: "Ortiqcha yoki ta'sir qilmaydigan omil IDsi" },
    explanation: { type: Type.STRING },
  },
};

const logisticsCaseSchema = {
  type: Type.OBJECT,
  required: ['title', 'scenario', 'metrics', 'solutions', 'correctSolutionId', 'partialSolutionId', 'explanation'],
  properties: {
    title: { type: Type.STRING },
    scenario: { type: Type.STRING },
    metrics: {
      type: Type.ARRAY,
      description: "Aynan 3 ta raqamli iqtisodiy-geografik ko'rsatkich.",
      items: {
        type: Type.OBJECT,
        required: ['label', 'value'],
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.STRING },
        },
      },
    },
    solutions: {
      type: Type.ARRAY,
      description: "Aynan 4 ta strategik yechim varianti.",
      items: {
        type: Type.OBJECT,
        required: ['id', 'title', 'description'],
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
        },
      },
    },
    correctSolutionId: { type: Type.STRING },
    partialSolutionId: { type: Type.STRING },
    explanation: { type: Type.STRING },
  },
};

const clusterMissionSchema = {
  type: Type.OBJECT,
  required: [
    'title',
    'scenario',
    'targetGoal',
    'rawOptions',
    'transportOptions',
    'consumerOptions',
    'correctCombo',
    'explanation',
  ],
  properties: {
    title: { type: Type.STRING },
    scenario: { type: Type.STRING },
    targetGoal: { type: Type.STRING },
    rawOptions: {
      type: Type.ARRAY,
      description: "Aynan 3 ta xomashyo bazasi varianti.",
      items: {
        type: Type.OBJECT,
        required: ['id', 'label', 'hint'],
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          hint: { type: Type.STRING },
        },
      },
    },
    transportOptions: {
      type: Type.ARRAY,
      description: "Aynan 3 ta transport turi varianti.",
      items: {
        type: Type.OBJECT,
        required: ['id', 'label', 'hint'],
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          hint: { type: Type.STRING },
        },
      },
    },
    consumerOptions: {
      type: Type.ARRAY,
      description: "Aynan 3 ta asosiy iste'molchi varianti.",
      items: {
        type: Type.OBJECT,
        required: ['id', 'label', 'hint'],
        properties: {
          id: { type: Type.STRING },
          label: { type: Type.STRING },
          hint: { type: Type.STRING },
        },
      },
    },
    correctCombo: {
      type: Type.OBJECT,
      required: ['rawId', 'transportId', 'consumerId'],
      properties: {
        rawId: { type: Type.STRING },
        transportId: { type: Type.STRING },
        consumerId: { type: Type.STRING },
      },
    },
    explanation: { type: Type.STRING },
  },
};

function normalizeZoneId(val: string, fallback: 'A' | 'B' | 'C' | 'D'): 'A' | 'B' | 'C' | 'D' {
  const upper = val.trim().toUpperCase();
  if (upper === 'A' || upper === 'B' || upper === 'C' || upper === 'D') {
    return upper;
  }
  return fallback;
}

interface RawFactoryStart {
  missionTitle: string;
  regionContext: string;
  factoryLocation: {
    title: string;
    scenario: string;
    factoryType: string;
    mapFeatures: {
      mountainLabel: string;
      riverLabel: string;
      railwayLabel: string;
      quarryLabel: string;
      cityLabel: string;
      powerLabel: string;
    };
    zones: Array<{
      id: string;
      name: string;
      x: number;
      y: number;
      rawMaterialAccess: string;
      transportAccess: string;
      energyAndMarket: string;
      riskNote: string;
    }>;
    correctZoneId: string;
    partialZoneId: string;
    explanation: string;
  };
}

function buildFactoryQuestion(raw: RawFactoryStart['factoryLocation']): FactoryLocationQuestion {
  const zoneIds: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const rawZones = raw?.zones ?? [];
  if (rawZones.length < 4) {
    throw new Error('INVALID_ZONES_COUNT');
  }

  const normalizedZones = zoneIds.map((id, idx) => {
    const z = rawZones[idx];
    const clampX = Math.max(16, Math.min(84, Math.round(Number(z.x) || 20 + idx * 18)));
    const clampY = Math.max(16, Math.min(82, Math.round(Number(z.y) || 25 + (idx % 2) * 35)));
    return {
      id,
      name: z.name,
      x: clampX,
      y: clampY,
      rawMaterialAccess: z.rawMaterialAccess,
      transportAccess: z.transportAccess,
      energyAndMarket: z.energyAndMarket,
      riskNote: z.riskNote,
    };
  });

  const correctZoneId = normalizeZoneId(raw.correctZoneId, 'A');
  let partialZoneId = normalizeZoneId(raw.partialZoneId, 'B');
  if (partialZoneId === correctZoneId) {
    partialZoneId = zoneIds.find((z) => z !== correctZoneId) ?? 'B';
  }

  return {
    id: 'q1-factory',
    type: 'factory_location',
    typeLabel: 'Zavod joylashuvi',
    title: raw.title,
    scenario: raw.scenario,
    factoryType: raw.factoryType,
    mapFeatures: raw.mapFeatures,
    zones: normalizedZones,
    correctZoneId,
    partialZoneId,
    explanation: raw.explanation,
  };
}

async function generateJson<T>(
  ai: GoogleGenAI,
  prompt: string,
  schema: Record<string, unknown>
): Promise<T> {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: prompt,
        config: {
          systemInstruction:
            "Siz faqat berilgan JSON schema formatida javob qaytaradigan o'zbek tilidagi (lotin alifbosida) iqtisodiy geografiya ekspertisiz. Matnlar lo'nda, aniq va imlo xatolarsiz bo'lsin.",
          responseMimeType: 'application/json',
          responseSchema: schema,
        },
      });
      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('EMPTY_MODEL_RESPONSE');
      }
      return JSON.parse(rawText) as T;
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : '';
      if (attempt === 0 && (errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED'))) {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }
  }
  throw lastError;
}

function handleApiError(res: express.Response, error: unknown) {
  const message = error instanceof Error ? error.message : 'UNKNOWN_ERROR';
  console.error('Gemini question generation error:', message);

  if (message === 'MISSING_GEMINI_API_KEY') {
    res.status(500).json({
      error: 'API_KEY_MISSING',
      message: "Gemini API kaliti topilmadi. Settings > Secrets bo'limida GEMINI_API_KEY ni tekshiring.",
    });
    return;
  }

  if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID') || message.includes('403')) {
    res.status(403).json({
      error: 'API_KEY_INVALID',
      message: "Gemini API kaliti yaroqsiz yoki ruxsat berilmagan.",
    });
    return;
  }

  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    res.status(429).json({
      error: 'RATE_LIMITED',
      message: "So'rovlar limiti vaqtincha tugadi. Bir necha soniyadan so'ng qayta urinib ko'ring.",
    });
    return;
  }

  res.status(502).json({
    error: 'GENERATION_FAILED',
    message: "AI savollarni shakllantirishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
  });
}

function sanitizeTitles(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
    .slice(0, 10)
    .map((t) => t.trim().slice(0, 120));
}

interface StartMissionPayload {
  missionId: string;
  missionTitle: string;
  regionContext: string;
  theme: string;
  firstQuestion: FactoryLocationQuestion;
}

let bufferedStartMission: StartMissionPayload | null = null;
let warmingPromise: Promise<StartMissionPayload> | null = null;
let recentWarmTitles: string[] = [];

async function generateStartMissionPayload(previousTitles: string[]): Promise<StartMissionPayload> {
  const ai = getGeminiClient();
  const theme = GEO_SCENARIO_THEMES[Math.floor(Math.random() * GEO_SCENARIO_THEMES.length)];
  const uniqueSeed = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  const avoidanceBlock =
    previousTitles.length > 0
      ? `\nQuyidagi oldingi sarlavhalarni TAKRORLAMA:\n- ${previousTitles.join('\n- ')}`
      : '';

  const prompt = `Geografiya o'quvchilari uchun "Qurilish materiallari sanoati" mavzusida yangi missiya va 1-topshiriqni (Zavod joylashuvi) tuz.
Yo'nalish: ${theme}
Kod: ${uniqueSeed}${avoidanceBlock}

Talablar:
- Sof o'zbek tilida (lotin alifbosi).
- factoryLocation ichida aynan 4 ta nomzod zona (id: "A", "B", "C", "D") bo'lsin.
- Xarita koordinatalari (x: 18..82, y: 18..82) bir-birining ustiga tushmasin.
- Faqat 1 ta zona eng maqbul ("correctZoneId"), 1 tasi qisman maqbul ("partialZoneId"), qolgan 2 tasi samarasiz bo'lsin.
- explanation ("Nima uchun bunday?") 2-3 ta aniq geografik gapdan iborat bo'lsin.`;

  const raw = await generateJson<RawFactoryStart>(ai, prompt, startMissionSchema);
  const q1 = buildFactoryQuestion(raw.factoryLocation);

  return {
    missionId: `mission-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    missionTitle: raw.missionTitle,
    regionContext: raw.regionContext,
    theme,
    firstQuestion: q1,
  };
}

function triggerWarmStart() {
  if (warmingPromise || bufferedStartMission) return;
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'MY_GEMINI_API_KEY') return;

  warmingPromise = generateStartMissionPayload(recentWarmTitles.slice(-8))
    .then((payload) => {
      bufferedStartMission = payload;
      recentWarmTitles = [
        ...recentWarmTitles,
        payload.missionTitle,
        payload.firstQuestion.title,
      ].slice(-12);
      return payload;
    })
    .finally(() => {
      warmingPromise = null;
    });
  warmingPromise.catch(() => {
    // Silent background pre-warm; live requests handle errors explicitly
  });
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Phase 1: Fast start returns mission metadata + Question 1 immediately
app.post('/api/mission/start', async (req, res) => {
  try {
    const previousTitles = sanitizeTitles(req.body?.previousTitles);

    if (
      bufferedStartMission &&
      !previousTitles.includes(bufferedStartMission.missionTitle) &&
      !previousTitles.includes(bufferedStartMission.firstQuestion.title)
    ) {
      const ready = bufferedStartMission;
      bufferedStartMission = null;
      res.json(ready);
      return;
    }

    if (warmingPromise) {
      try {
        const warmed = await warmingPromise;
        if (
          !previousTitles.includes(warmed.missionTitle) &&
          !previousTitles.includes(warmed.firstQuestion.title)
        ) {
          bufferedStartMission = null;
          res.json(warmed);
          return;
        }
      } catch {
        // Fall through to live generation
      }
    }

    const payload = await generateStartMissionPayload(previousTitles);
    recentWarmTitles = [
      ...recentWarmTitles,
      payload.missionTitle,
      payload.firstQuestion.title,
    ].slice(-12);
    res.json(payload);
  } catch (error) {
    handleApiError(res, error);
  }
});

// Fast single-step endpoint (step 2..5) for sequential background preloading
app.post('/api/mission/question', async (req, res) => {
  try {
    const ai = getGeminiClient();
    const step = Number(req.body?.step);
    if (![2, 3, 4, 5].includes(step)) {
      res.status(400).json({
        error: 'INVALID_STEP',
        message: "Noto'g'ri topshiriq bosqichi ko'rsatildi.",
      });
      return;
    }

    const missionTitle =
      typeof req.body?.missionTitle === 'string'
        ? req.body.missionTitle.trim().slice(0, 140)
        : 'Qurilish materiallari sanoati';
    const regionContext =
      typeof req.body?.regionContext === 'string'
        ? req.body.regionContext.trim().slice(0, 220)
        : "O'zbekiston va Markaziy Osiyo hududlari";
    const previousTitles = sanitizeTitles(req.body?.previousTitles);
    const seed = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const avoidText = previousTitles.length > 0 ? `\nOldingilarni takrorlama: ${previousTitles.join(', ')}` : '';

    if (step === 2) {
      const prompt = `Missiya: "${missionTitle}" (${regionContext}). Kod: ${seed}-Q2.${avoidText}
"Xomashyo va mahsulot zanjiri" turida 2-topshiriqni tuz.
Aynan 4 ta turli mineral xomashyo (ohaktosh, kvars qumi, gips, bazalt, kaolin, granit, gil, mergel, perlitlardan 4 tasi) va ulardan olinadigan 4 ta tayyor qurilish materiali juftligini sof o'zbek tilida (lotin) tuz. Matnlar lo'nda bo'lsin.`;

      const rawQ2 = await generateJson<{
        title: string;
        scenario: string;
        pairs: Array<{ id: string; rawMaterial: string; rawDetail: string; product: string; productDetail: string }>;
        explanation: string;
      }>(ai, prompt, chainMatchingSchema);

      const pairs = (rawQ2.pairs ?? []).slice(0, 4).map((p, idx) => ({
        id: p.id || `pair-${idx + 1}`,
        rawMaterial: p.rawMaterial,
        rawDetail: p.rawDetail,
        product: p.product,
        productDetail: p.productDetail,
      }));
      if (pairs.length < 4) throw new Error('INVALID_PAIRS_COUNT');

      let shuffledProducts = shuffleArray(
        pairs.map((p) => ({ id: p.id, product: p.product, productDetail: p.productDetail }))
      );
      if (shuffledProducts.every((item, idx) => item.id === pairs[idx].id) && shuffledProducts.length >= 2) {
        shuffledProducts = [...shuffledProducts.slice(1), shuffledProducts[0]];
      }

      const q2: ChainMatchingQuestion = {
        id: 'q2-chain',
        type: 'chain_matching',
        typeLabel: 'Xomashyo va mahsulot zanjiri',
        title: rawQ2.title,
        scenario: rawQ2.scenario,
        pairs,
        shuffledProducts,
        explanation: rawQ2.explanation,
      };
      res.json({ question: q2 });
      return;
    }

    if (step === 3) {
      const prompt = `Missiya: "${missionTitle}" (${regionContext}). Kod: ${seed}-Q3.${avoidText}
"Ortiqcha omilni chiqarib tashlash" turida 3-topshiriqni tuz.
Muayyan qurilish materiallari zavodi (targetIndustry) uchun aynan 5 ta joylashuv omili tuz: 4 tasi hal qiluvchi geografik-iqtisodiy omil, aynan 1 tasi (oddFactorId) esa ta'sir qilmaydigan yoki xato omil bo'lsin. Sof o'zbek tilida, lo'nda.`;

      const rawQ3 = await generateJson<{
        title: string;
        scenario: string;
        targetIndustry: string;
        factors: Array<{ id: string; label: string; category: string; description: string }>;
        oddFactorId: string;
        explanation: string;
      }>(ai, prompt, oddFactorSchema);

      const factors = (rawQ3.factors ?? []).slice(0, 5).map((f, idx) => ({
        id: f.id || `factor-${idx + 1}`,
        label: f.label,
        category: f.category,
        description: f.description,
      }));
      if (factors.length < 4) throw new Error('INVALID_FACTORS_COUNT');
      const oddFactorId = factors.some((f) => f.id === rawQ3.oddFactorId)
        ? rawQ3.oddFactorId
        : factors[factors.length - 1].id;

      const q3: OddFactorOutQuestion = {
        id: 'q3-odd-factor',
        type: 'odd_factor_out',
        typeLabel: 'Ortiqcha omilni chiqarib tashlash',
        title: rawQ3.title,
        scenario: rawQ3.scenario,
        targetIndustry: rawQ3.targetIndustry,
        factors,
        oddFactorId,
        explanation: rawQ3.explanation,
      };
      res.json({ question: q3 });
      return;
    }

    if (step === 4) {
      const prompt = `Missiya: "${missionTitle}" (${regionContext}). Kod: ${seed}-Q4.${avoidText}
"Logistika va iqtisodiy muammo" turida 4-topshiriqni tuz.
Qurilish materiallari yetkazib berish yoki tannarx muammosi bo'yicha keys, aynan 3 ta raqamli ko'rsatkich (metrics) va aynan 4 ta yechim (correctSolutionId eng samarali, partialSolutionId qisman yechim) tuz. Sof o'zbek tilida, lo'nda.`;

      const rawQ4 = await generateJson<{
        title: string;
        scenario: string;
        metrics: Array<{ label: string; value: string }>;
        solutions: Array<{ id: string; title: string; description: string }>;
        correctSolutionId: string;
        partialSolutionId: string;
        explanation: string;
      }>(ai, prompt, logisticsCaseSchema);

      const solutions = (rawQ4.solutions ?? []).slice(0, 4).map((s, idx) => ({
        id: s.id || `sol-${idx + 1}`,
        title: s.title,
        description: s.description,
      }));
      if (solutions.length < 4) throw new Error('INVALID_SOLUTIONS_COUNT');
      const correctSolutionId = solutions.some((s) => s.id === rawQ4.correctSolutionId)
        ? rawQ4.correctSolutionId
        : solutions[0].id;
      let partialSolutionId = solutions.some((s) => s.id === rawQ4.partialSolutionId)
        ? rawQ4.partialSolutionId
        : solutions[1].id;
      if (partialSolutionId === correctSolutionId) {
        partialSolutionId = solutions.find((s) => s.id !== correctSolutionId)?.id ?? solutions[1].id;
      }

      const q4: LogisticsCaseQuestion = {
        id: 'q4-logistics',
        type: 'logistics_case',
        typeLabel: 'Logistika va iqtisodiy muammo',
        title: rawQ4.title,
        scenario: rawQ4.scenario,
        metrics: (rawQ4.metrics ?? []).slice(0, 3),
        solutions,
        correctSolutionId,
        partialSolutionId,
        explanation: rawQ4.explanation,
      };
      res.json({ question: q4 });
      return;
    }

    // step === 5
    const prompt = `Missiya: "${missionTitle}" (${regionContext}). Kod: ${seed}-Q5.${avoidText}
"Sanoat klasteri missiyasi" turida 5-topshiriqni tuz.
Ma'lum qurilish maqsadi (targetGoal) uchun 3 ustunli samarali zanjir tuz: rawOptions (3 ta), transportOptions (3 ta), consumerOptions (3 ta) va correctCombo. Sof o'zbek tilida, lo'nda.`;

    const rawQ5 = await generateJson<{
      title: string;
      scenario: string;
      targetGoal: string;
      rawOptions: Array<{ id: string; label: string; hint: string }>;
      transportOptions: Array<{ id: string; label: string; hint: string }>;
      consumerOptions: Array<{ id: string; label: string; hint: string }>;
      correctCombo: { rawId: string; transportId: string; consumerId: string };
      explanation: string;
    }>(ai, prompt, clusterMissionSchema);

    const rawOptions = (rawQ5.rawOptions ?? []).slice(0, 3).map((o, i) => ({
      id: o.id || `raw-${i + 1}`,
      label: o.label,
      hint: o.hint,
    }));
    const transportOptions = (rawQ5.transportOptions ?? []).slice(0, 3).map((o, i) => ({
      id: o.id || `tr-${i + 1}`,
      label: o.label,
      hint: o.hint,
    }));
    const consumerOptions = (rawQ5.consumerOptions ?? []).slice(0, 3).map((o, i) => ({
      id: o.id || `cons-${i + 1}`,
      label: o.label,
      hint: o.hint,
    }));
    if (rawOptions.length < 3 || transportOptions.length < 3 || consumerOptions.length < 3) {
      throw new Error('INVALID_CLUSTER_OPTIONS');
    }

    const q5: ClusterMissionQuestion = {
      id: 'q5-cluster',
      type: 'cluster_mission',
      typeLabel: 'Sanoat klasteri missiyasi',
      title: rawQ5.title,
      scenario: rawQ5.scenario,
      targetGoal: rawQ5.targetGoal,
      rawOptions,
      transportOptions,
      consumerOptions,
      correctCombo: {
        rawId: rawOptions.some((o) => o.id === rawQ5.correctCombo.rawId)
          ? rawQ5.correctCombo.rawId
          : rawOptions[0].id,
        transportId: transportOptions.some((o) => o.id === rawQ5.correctCombo.transportId)
          ? rawQ5.correctCombo.transportId
          : transportOptions[0].id,
        consumerId: consumerOptions.some((o) => o.id === rawQ5.correctCombo.consumerId)
          ? rawQ5.correctCombo.consumerId
          : consumerOptions[0].id,
      },
      explanation: rawQ5.explanation,
    };

    // Once Q5 is generated, pre-warm next game's Q1 quietly
    triggerWarmStart();

    res.json({ question: q5 });
  } catch (error) {
    handleApiError(res, error);
  }
});

const remainingMissionSchema = {
  type: Type.OBJECT,
  required: ['chainMatching', 'oddFactorOut', 'logisticsCase', 'clusterMission'],
  properties: {
    chainMatching: chainMatchingSchema,
    oddFactorOut: oddFactorSchema,
    logisticsCase: logisticsCaseSchema,
    clusterMission: clusterMissionSchema,
  },
};

// Legacy batch endpoint kept for compatibility
app.post('/api/mission/remaining', async (req, res) => {
  try {
    const ai = getGeminiClient();
    const missionTitle =
      typeof req.body?.missionTitle === 'string'
        ? req.body.missionTitle.trim().slice(0, 140)
        : 'Qurilish materiallari sanoati';
    const regionContext =
      typeof req.body?.regionContext === 'string'
        ? req.body.regionContext.trim().slice(0, 220)
        : "O'zbekiston va Markaziy Osiyo hududlari";
    const previousTitles = sanitizeTitles(req.body?.previousTitles);
    const seed = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const avoidText = previousTitles.length > 0 ? `\nOldingilarni takrorlama: ${previousTitles.join(', ')}` : '';

    const prompt = `Missiya: "${missionTitle}" (${regionContext}). Kod: ${seed}.${avoidText}
"Qurilish materiallari sanoati" mavzusida quyidagi 4 ta topshiriqni (2-5-topshiriqlar) sof o'zbek tilida (lotin alifbosida) tuz:
1. chainMatching: Aynan 4 ta turli mineral xomashyo (ohaktosh, kvars qumi, gips, bazalt, kaolin, granit, gil, mergel, perlit) va tayyor qurilish materiali juftligi.
2. oddFactorOut: Muayyan qurilish materiallari zavodi (targetIndustry) uchun aynan 5 ta omil (4 tasi muhim, aynan 1 tasi oddFactorId — ortiqcha yoki xato).
3. logisticsCase: Iqtisodiy-geografik muammo keysi, aynan 3 ta ko'rsatkich (metrics) va aynan 4 ta yechim (correctSolutionId eng samarali, partialSolutionId qisman yechim).
4. clusterMission: Sanoat klasteri uchun rawOptions (3 ta), transportOptions (3 ta), consumerOptions (3 ta) va correctCombo.`;

    const raw = await generateJson<{
      chainMatching: {
        title: string;
        scenario: string;
        pairs: Array<{ id: string; rawMaterial: string; rawDetail: string; product: string; productDetail: string }>;
        explanation: string;
      };
      oddFactorOut: {
        title: string;
        scenario: string;
        targetIndustry: string;
        factors: Array<{ id: string; label: string; category: string; description: string }>;
        oddFactorId: string;
        explanation: string;
      };
      logisticsCase: {
        title: string;
        scenario: string;
        metrics: Array<{ label: string; value: string }>;
        solutions: Array<{ id: string; title: string; description: string }>;
        correctSolutionId: string;
        partialSolutionId: string;
        explanation: string;
      };
      clusterMission: {
        title: string;
        scenario: string;
        targetGoal: string;
        rawOptions: Array<{ id: string; label: string; hint: string }>;
        transportOptions: Array<{ id: string; label: string; hint: string }>;
        consumerOptions: Array<{ id: string; label: string; hint: string }>;
        correctCombo: { rawId: string; transportId: string; consumerId: string };
        explanation: string;
      };
    }>(ai, prompt, remainingMissionSchema);

    const rawQ2 = raw.chainMatching;
    const rawQ3 = raw.oddFactorOut;
    const rawQ4 = raw.logisticsCase;
    const rawQ5 = raw.clusterMission;

    const pairs = (rawQ2.pairs ?? []).slice(0, 4).map((p, idx) => ({
      id: p.id || `pair-${idx + 1}`,
      rawMaterial: p.rawMaterial,
      rawDetail: p.rawDetail,
      product: p.product,
      productDetail: p.productDetail,
    }));
    if (pairs.length < 4) throw new Error('INVALID_PAIRS_COUNT');

    let shuffledProducts = shuffleArray(
      pairs.map((p) => ({ id: p.id, product: p.product, productDetail: p.productDetail }))
    );
    if (shuffledProducts.every((item, idx) => item.id === pairs[idx].id) && shuffledProducts.length >= 2) {
      shuffledProducts = [...shuffledProducts.slice(1), shuffledProducts[0]];
    }

    const q2: ChainMatchingQuestion = {
      id: 'q2-chain',
      type: 'chain_matching',
      typeLabel: 'Xomashyo va mahsulot zanjiri',
      title: rawQ2.title,
      scenario: rawQ2.scenario,
      pairs,
      shuffledProducts,
      explanation: rawQ2.explanation,
    };

    const factors = (rawQ3.factors ?? []).slice(0, 5).map((f, idx) => ({
      id: f.id || `factor-${idx + 1}`,
      label: f.label,
      category: f.category,
      description: f.description,
    }));
    if (factors.length < 4) throw new Error('INVALID_FACTORS_COUNT');
    const oddFactorId = factors.some((f) => f.id === rawQ3.oddFactorId)
      ? rawQ3.oddFactorId
      : factors[factors.length - 1].id;

    const q3: OddFactorOutQuestion = {
      id: 'q3-odd-factor',
      type: 'odd_factor_out',
      typeLabel: 'Ortiqcha omilni chiqarib tashlash',
      title: rawQ3.title,
      scenario: rawQ3.scenario,
      targetIndustry: rawQ3.targetIndustry,
      factors,
      oddFactorId,
      explanation: rawQ3.explanation,
    };

    const solutions = (rawQ4.solutions ?? []).slice(0, 4).map((s, idx) => ({
      id: s.id || `sol-${idx + 1}`,
      title: s.title,
      description: s.description,
    }));
    if (solutions.length < 4) throw new Error('INVALID_SOLUTIONS_COUNT');
    const correctSolutionId = solutions.some((s) => s.id === rawQ4.correctSolutionId)
      ? rawQ4.correctSolutionId
      : solutions[0].id;
    let partialSolutionId = solutions.some((s) => s.id === rawQ4.partialSolutionId)
      ? rawQ4.partialSolutionId
      : solutions[1].id;
    if (partialSolutionId === correctSolutionId) {
      partialSolutionId = solutions.find((s) => s.id !== correctSolutionId)?.id ?? solutions[1].id;
    }

    const q4: LogisticsCaseQuestion = {
      id: 'q4-logistics',
      type: 'logistics_case',
      typeLabel: 'Logistika va iqtisodiy muammo',
      title: rawQ4.title,
      scenario: rawQ4.scenario,
      metrics: (rawQ4.metrics ?? []).slice(0, 3),
      solutions,
      correctSolutionId,
      partialSolutionId,
      explanation: rawQ4.explanation,
    };

    const rawOptions = (rawQ5.rawOptions ?? []).slice(0, 3).map((o, i) => ({
      id: o.id || `raw-${i + 1}`,
      label: o.label,
      hint: o.hint,
    }));
    const transportOptions = (rawQ5.transportOptions ?? []).slice(0, 3).map((o, i) => ({
      id: o.id || `tr-${i + 1}`,
      label: o.label,
      hint: o.hint,
    }));
    const consumerOptions = (rawQ5.consumerOptions ?? []).slice(0, 3).map((o, i) => ({
      id: o.id || `cons-${i + 1}`,
      label: o.label,
      hint: o.hint,
    }));
    if (rawOptions.length < 3 || transportOptions.length < 3 || consumerOptions.length < 3) {
      throw new Error('INVALID_CLUSTER_OPTIONS');
    }

    const q5: ClusterMissionQuestion = {
      id: 'q5-cluster',
      type: 'cluster_mission',
      typeLabel: 'Sanoat klasteri missiyasi',
      title: rawQ5.title,
      scenario: rawQ5.scenario,
      targetGoal: rawQ5.targetGoal,
      rawOptions,
      transportOptions,
      consumerOptions,
      correctCombo: {
        rawId: rawOptions.some((o) => o.id === rawQ5.correctCombo.rawId)
          ? rawQ5.correctCombo.rawId
          : rawOptions[0].id,
        transportId: transportOptions.some((o) => o.id === rawQ5.correctCombo.transportId)
          ? rawQ5.correctCombo.transportId
          : transportOptions[0].id,
        consumerId: consumerOptions.some((o) => o.id === rawQ5.correctCombo.consumerId)
          ? rawQ5.correctCombo.consumerId
          : consumerOptions[0].id,
      },
      explanation: rawQ5.explanation,
    };

    res.json({
      questions: [q2, q3, q4, q5],
    });
  } catch (error) {
    handleApiError(res, error);
  }
});

// Unified fallback endpoint if needed
app.post('/api/questions', async (req, res) => {
  try {
    const startResp = await fetch(`http://127.0.0.1:${PORT}/api/mission/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body ?? {}),
    });
    const startData = await startResp.json();
    if (!startResp.ok) {
      res.status(startResp.status).json(startData);
      return;
    }

    const remResp = await fetch(`http://127.0.0.1:${PORT}/api/mission/remaining`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        missionTitle: startData.missionTitle,
        regionContext: startData.regionContext,
        previousTitles: req.body?.previousTitles ?? [],
      }),
    });
    const remData = await remResp.json();
    if (!remResp.ok) {
      res.status(remResp.status).json(remData);
      return;
    }

    const bundle: MissionBundle = {
      missionId: startData.missionId,
      missionTitle: startData.missionTitle,
      regionContext: startData.regionContext,
      questions: [startData.firstQuestion, ...remData.questions],
    };
    res.json(bundle);
  } catch (error) {
    handleApiError(res, error);
  }
});

async function startServer() {
  const distDir = path.resolve(__dirname, 'dist');
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (process.env.NODE_ENV !== 'development' && fs.existsSync(distDir));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT} (production=${isProduction})`);
    triggerWarmStart();
  });
}

startServer();
