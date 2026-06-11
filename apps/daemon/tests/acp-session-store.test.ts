import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'vitest';
import {
  getAcpConversationSession,
  getAcpConversationSessionRecord,
  setAcpConversationSession,
} from '../src/acp-session-store.js';
import { acquireAcpSessionRunLock } from '../src/acp-session-lock.js';

test('ACP session store persists sessions per conversation agent key', () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'od-acp-session-store-'));

  setAcpConversationSession(
    dataDir,
    { projectId: 'project-1', conversationId: 'conversation-1', agentId: 'agent-a' },
    'session-a',
    'default',
    'config-default',
    'default',
  );
  setAcpConversationSession(
    dataDir,
    { projectId: 'project-1', conversationId: 'conversation-2', agentId: 'agent-a' },
    'session-b',
    'custom-model',
    'config-custom',
    'custom-model',
  );

  assert.equal(
    getAcpConversationSession(dataDir, {
      projectId: 'project-1',
      conversationId: 'conversation-1',
      agentId: 'agent-a',
    }),
    'session-a',
  );
  assert.deepEqual(
    getAcpConversationSessionRecord(dataDir, {
      projectId: 'project-1',
      conversationId: 'conversation-1',
      agentId: 'agent-a',
    }),
      {
        sessionId: 'session-a',
        model: 'default',
        modelConfigId: 'config-default',
        requestedModel: 'default',
        updatedAt: getAcpConversationSessionRecord(dataDir, {
          projectId: 'project-1',
          conversationId: 'conversation-1',
          agentId: 'agent-a',
        })?.updatedAt,
      },
  );
  assert.equal(
    getAcpConversationSession(dataDir, {
      projectId: 'project-1',
      conversationId: 'conversation-2',
      agentId: 'agent-a',
    }),
    'session-b',
  );
});

test('ACP session lock serializes runs for the same upstream session', async () => {
  const events: string[] = [];
  const releaseA = await acquireAcpSessionRunLock('agent:session-a');
  const second = (async () => {
    const releaseB = await acquireAcpSessionRunLock('agent:session-a');
    events.push('second-acquired');
    releaseB();
  })();

  await Promise.resolve();
  events.push('first-held');
  assert.deepEqual(events, ['first-held']);
  releaseA();
  await second;
  assert.deepEqual(events, ['first-held', 'second-acquired']);
});

test('ACP session store ignores unsafe keys', () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'od-acp-session-store-'));

  setAcpConversationSession(
    dataDir,
    { projectId: '../project', conversationId: 'conversation-1', agentId: 'agent-a' },
    'session-a',
  );

  assert.equal(
    getAcpConversationSession(dataDir, {
      projectId: '../project',
      conversationId: 'conversation-1',
      agentId: 'agent-a',
    }),
    null,
  );
  assert.equal(fs.existsSync(path.join(dataDir, 'acp-sessions.json')), false);
});
