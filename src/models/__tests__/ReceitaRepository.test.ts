import { ReceitaRepository } from "../ReceitaRepository";
import { Receita } from "../../entities/Receita";
import { existsSync, unlinkSync, mkdirSync } from "fs";
import path from "path";

// Caminho para criar o arquivo temporario na pasta 'dados' da raiz do projeto
const PASTA_DADOS = path.join(__dirname, "../../../dados");
const ARQUIVO_TESTE = path.join(PASTA_DADOS, "receitas_teste.json");

describe("ReceitaRepository", () => {
  let repo: ReceitaRepository;

  beforeEach(async () => {
    if (!existsSync(PASTA_DADOS)) {
      mkdirSync(PASTA_DADOS, { recursive: true });
    }
    repo = new ReceitaRepository(ARQUIVO_TESTE);
    await repo.salvar([]);
  });

  afterAll(() => {
    if (existsSync(ARQUIVO_TESTE)) unlinkSync(ARQUIVO_TESTE);
  });

  // a) Criar receita
  it("deve criar uma receita e retornar com id 1", async () => {
    const r = await repo.criar("Bolo", "Bom", "30 min", null);
    expect(r).toBeInstanceOf(Receita);
    expect(r.id).toBe(1);
    expect(r.titulo).toBe("Bolo");
    expect(r.foto).toBeNull();
  });

  // b) Criar com foto
  it("deve criar uma receita salvando a foto corretamente", async () => {
    const r = await repo.criar("Bolo", "Bom", "30 min", "/uploads/foto.jpg");
    expect(r.foto).toBe("/uploads/foto.jpg");
  });

  // c) Listar
  it("deve listar 2 receitas com os titulos corretos", async () => {
    await repo.criar("Bolo", "", "", null);
    await repo.criar("Pao", "", "", null);
    const lista = await repo.listar();
    expect(lista).toHaveLength(2);
    expect(lista[0].titulo).toBe("Bolo");
    expect(lista[1].titulo).toBe("Pao");
  });

  // d) Buscar por id
  it("deve encontrar receita por id com toBeDefined e titulo correto", async () => {
    await repo.criar("Bolo", "Bom", "30 min", null);
    const r = await repo.buscarPorId(1);
    expect(r).toBeDefined();
    expect(r!.titulo).toBe("Bolo");
  });

  // e) Buscar id inexistente
  it("deve retornar undefined para id inexistente", async () => {
    const r = await repo.buscarPorId(999);
    expect(r).toBeUndefined();
  });

  // f) Remover existente
  it("deve remover receita existente e deixar lista vazia", async () => {
    await repo.criar("Bolo", "", "", null);
    const ok = await repo.remover(1);
    expect(ok).toBe(true);
    const lista = await repo.listar();
    expect(lista).toHaveLength(0);
  });

  // g) Remover inexistente
  it("deve retornar false ao remover id inexistente", async () => {
    const ok = await repo.remover(999);
    expect(ok).toBe(false);
  });

  // h) Criar com titulo vazio
  it("deve lancar erro ao tentar criar com titulo vazio", async () => {
    await expect(repo.criar("", "", "", null)).rejects.toThrow();
  });

  // --- DESAFIOS BÔNUS (18 e 19) ---

  // 18. Listar com filtro por termo
  it("deve filtrar receitas por termo de busca (listar)", async () => {
    await repo.criar("Bolo de Chocolate", "", "", null);
    await repo.criar("Bolo de Cenoura", "", "", null);
    await repo.criar("Coxinha", "", "", null);

    const filtrados = await repo.listar("Bolo");
    expect(filtrados).toHaveLength(2);
  });

  // 19. Atualizar receita
  it("deve atualizar o titulo de uma receita mantendo o id", async () => {
    const criada = await repo.criar("Bolo Simples", "Desc", "10 min", null);
    const atualizada = await repo.atualizar(criada.id, { titulo: "Bolo Especial" });

    expect(atualizada).not.toBeNull();
    expect(atualizada!.titulo).toBe("Bolo Especial");
    expect(atualizada!.id).toBe(criada.id);
  });
});