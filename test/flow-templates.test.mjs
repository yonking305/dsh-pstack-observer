import test from 'node:test';
import assert from 'node:assert/strict';
import { FLOW_TEMPLATES, findFlowTemplate } from '../lib/flow-templates.js';

test('flow catalog defines 22 playbooks plus fallback and standalone skill', () => {
  assert.equal(FLOW_TEMPLATES.length, 24);
  assert.equal(new Set(FLOW_TEMPLATES.map((item) => item.id)).size, 24);
  assert.equal(FLOW_TEMPLATES.filter((item) => !item.kindLabel).length, 22);
  assert.equal(findFlowTemplate('figure-it-out')?.kindLabel, '兜底技能');
  assert.equal(findFlowTemplate('skill-interrogate')?.kindLabel, '独立技能');
  for (const id of ['bug-fix', 'feature', 'refactoring', 'perf-issue', 'shipping', 'autopilot-full', 'worktree-cleanup']) {
    assert.ok(findFlowTemplate(id), id);
  }
});

test('flow catalog totals 127 nodes and every node has real drawer guidance', () => {
  let total = 0;
  for (const template of FLOW_TEMPLATES) {
    assert.equal(template.stages.length, template.nodes.length, template.id);
    assert.ok(template.heading && template.subtitle && template.prompt && template.gateBadge, template.id);
    for (const [index, node] of template.nodes.entries()) {
      total += 1;
      assert.ok(node.title && node.meta && node.icon, `${template.id}:${index + 1}`);
      assert.ok(node.proto && node.proto.summary, `${template.id}:${index + 1}`);
      assert.ok(Array.isArray(node.proto.actions) && node.proto.actions.length > 0, `${template.id}:${index + 1}`);
      assert.ok(Array.isArray(node.proto.evidence) && node.proto.evidence.length > 0, `${template.id}:${index + 1}`);
      for (const skill of node.proto.skills) assert.ok(skill.name && skill.role && skill.note, `${template.id}:${index + 1}`);
      for (const principle of node.proto.principles) {
        assert.ok(principle.name && principle.zh && principle.claim && principle.proof, `${template.id}:${index + 1}`);
        assert.ok(['evidence', 'stated', 'required'].includes(principle.state), `${template.id}:${index + 1}`);
      }
    }
  }
  assert.equal(total, 127);
});
