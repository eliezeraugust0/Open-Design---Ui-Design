import fs from 'node:fs';
import path from 'node:path';

export interface AcpSessionRecord {
  sessionId: string;
  model: string;
  modelConfigId: string;
  requestedModel: string;
  updatedAt: number;
}

type AcpSessionMap = Record<string, AcpSessionRecord>;

export interface AcpSessionKey {
  projectId: string;
  conversationId: string;
  agentId: string;
}

const SAFE_KEY_RE = /^[A-Za-z0-9_.:-]+$/;

function storeFile(dataDir: string): string {
  return path.join(dataDir, 'acp-sessions.json');
}

function isSafeKeyPart(value: string): boolean {
  return SAFE_KEY_RE.test(value);
}

function mapKey(key: AcpSessionKey): string | null {
  if (!isSafeKeyPart(key.projectId) || !isSafeKeyPart(key.conversationId) || !isSafeKeyPart(key.agentId)) {
    return null;
  }
  return JSON.stringify([key.projectId, key.conversationId, key.agentId]);
}

function readMap(dataDir: string): AcpSessionMap {
  try {
    const raw = fs.readFileSync(storeFile(dataDir), 'utf8');
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const out: AcpSessionMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!value || typeof value !== 'object') continue;
      const record = value as Partial<AcpSessionRecord>;
      if (typeof record.sessionId !== 'string' || !record.sessionId.trim()) continue;
      const model =
        typeof record.model === 'string' && record.model.trim()
          ? record.model.trim()
          : '';
      const modelConfigId =
        typeof record.modelConfigId === 'string' && record.modelConfigId.trim()
          ? record.modelConfigId.trim()
          : '';
      const requestedModel =
        typeof record.requestedModel === 'string' && record.requestedModel.trim()
          ? record.requestedModel.trim()
          : '';
      out[key] = {
        sessionId: record.sessionId,
        model,
        modelConfigId,
        requestedModel,
        updatedAt: typeof record.updatedAt === 'number' ? record.updatedAt : 0,
      };
    }
    return out;
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      return {};
    }
    return {};
  }
}

function writeMap(dataDir: string, map: AcpSessionMap): void {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(storeFile(dataDir), `${JSON.stringify(map, null, 2)}\n`);
}

export function getAcpConversationSession(dataDir: string, key: AcpSessionKey): string | null {
  return getAcpConversationSessionRecord(dataDir, key)?.sessionId ?? null;
}

export function getAcpConversationSessionRecord(
  dataDir: string,
  key: AcpSessionKey,
): AcpSessionRecord | null {
  const id = mapKey(key);
  if (!id) return null;
  return readMap(dataDir)[id] ?? null;
}

export function setAcpConversationSession(
  dataDir: string,
  key: AcpSessionKey,
  sessionId: string,
  model = '',
  modelConfigId = '',
  requestedModel = '',
): void {
  const id = mapKey(key);
  if (!id || !sessionId.trim()) return;
  const map = readMap(dataDir);
  map[id] = {
    sessionId,
    model: model.trim(),
    modelConfigId: modelConfigId.trim(),
    requestedModel: requestedModel.trim(),
    updatedAt: Date.now(),
  };
  writeMap(dataDir, map);
}
