import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'vitest';
import {
  getAcpConversationSession,
  setAcpConversationSession,
} from '../src/acp-session-store.js';

test('ACP session store persists sessions per conversation agent key', () => {
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'od-acp-session-store-'));

  setAcpConversationSession(
    dataDir,
    { projectId: 'project-1', conversationId: 'conversation-1', agentId: 'agent-a' },
    'session-a',
  );
  setAcpConversationSession(
    dataDir,
    { projectId: 'project-1', conversationId: 'conversation-2', agentId: 'agent-a' },
    'session-b',
  );

  assert.equal(
    getAcpConversationSession(dataDir, {
      projectId: 'project-1',
      conversationId: 'conversation-1',
      agentId: 'agent-a',
    }),
    'session-a',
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
