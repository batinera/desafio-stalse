import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDay, initials, label } from "../../lib/labels";

test("label traduz valores conhecidos e devolve o original quando desconhecido", () => {
  assert.equal(label("in_progress"), "Em andamento");
  assert.equal(label("phone"), "Telefone");
  assert.equal(label("high"), "Alta");
  assert.equal(label("outro"), "outro");
});

test("formatDay converte AAAA-MM-DD para DD/MM e não quebra com valor inválido", () => {
  assert.equal(formatDay("2026-12-29"), "29/12");
  assert.equal(formatDay("invalido"), "invalido");
});

test("initials usa as duas primeiras palavras em maiúsculas", () => {
  assert.equal(initials("Ana Souza"), "AS");
  assert.equal(initials("Ana Maria Souza"), "AM");
  assert.equal(initials("maria"), "M");
  assert.equal(initials("   "), "");
});
