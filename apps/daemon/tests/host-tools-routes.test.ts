import { describe, expect, it } from 'vitest';

import { launchHostTool, resolveHostToolLaunchPlan } from '../src/routes/host-tools.js';

describe('host tools open-in launch plans', () => {
  it('uses the absolute macOS open command to reveal project folders in Finder', async () => {
    if (process.platform !== 'darwin') return;

    const plan = await resolveHostToolLaunchPlan('finder', '/tmp/open-design-project');

    expect(plan.available).toBe(true);
    expect(plan.command).toBe('/usr/bin/open');
    expect(plan.args).toEqual(['-R', '/tmp/open-design-project']);
  });

  it('finds macOS system app bundles outside /Applications and launches through absolute open', async () => {
    if (process.platform !== 'darwin') return;

    const plan = await resolveHostToolLaunchPlan('terminal', '/tmp/open-design-project');

    expect(plan.available).toBe(true);
    expect(plan.command).toBe('/usr/bin/open');
    expect(plan.args).toEqual(['-a', 'Terminal', '/tmp/open-design-project']);
  });
});

describe('host tools launch reporting (#3871)', () => {
  it('reports ok once the OS confirms the process spawned', async () => {
    // process.execPath (the running node binary) always spawns, so this
    // exercises the success path without depending on an installed editor.
    const result = await launchHostTool(process.execPath, ['--version']);

    expect(result.ok).toBe(true);
  });

  it('surfaces the launch failure instead of swallowing it', async () => {
    // shell:true on win32 runs the command through cmd.exe, which exits
    // non-zero rather than emitting an `error` event for a missing binary.
    if (process.platform === 'win32') return;

    const result = await launchHostTool('open-design-nonexistent-editor-3871', []);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toBeTruthy();
  });
});
