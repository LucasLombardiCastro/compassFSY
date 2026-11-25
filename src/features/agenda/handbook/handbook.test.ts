import { describe, expect, it } from "vitest";

import {
  getHandbookContent,
  HANDBOOK_CONTENT,
  HANDBOOK_EVENT_RULES,
} from "@/features/agenda/handbook/content";
import {
  findHandbookRule,
  normalizeHandbookTitle,
  resolveHandbookEntry,
} from "@/features/agenda/handbook/handbook";
import { AGENDA_SCHEDULE } from "@/features/agenda/schedule";

describe("handbook lookup", () => {
  it("normalises quotes, accents, punctuation and case", () => {
    expect(normalizeHandbookTitle("Atividade “Conheça seu Consultor”")).toBe(
      "atividade conheca seu consultor"
    );
    expect(normalizeHandbookTitle("Reunião dos CA's - Consultores")).toBe(
      "reuniao dos cas consultores"
    );
  });

  it("resolves a regular activity", () => {
    const entry = resolveHandbookEntry({
      title: 'Atividade "Conheça seu Consultor"',
      start_time: "2027-02-06T13:15:00-03:00",
    });
    expect(entry?.id).toBe("know-consultant");
  });

  it("uses the event date when a repeated title has different instructions", () => {
    const day3 = resolveHandbookEntry({
      title: 'Estudo do "Vem e Segue-me"',
      start_time: "2027-02-08T11:35:00-03:00",
    });
    const day4 = resolveHandbookEntry({
      title: "Estudo do “Vem e Segue-me”",
      start_time: "2027-02-09T09:25:00-03:00",
    });

    expect(day3?.id).toBe("study-day3");
    expect(day4?.id).toBe("study-day4");
  });

  it("resolves realistic database title variants to the right entry", () => {
    const cases: Array<[title: string, contentId: string]> = [
      ["Conheça o seu Consultor", "know-consultant"],
      ["Conheça seu consultor(a)", "know-consultant"],
      ["Conheça a sua Companhia", "know-company"],
      ["Reunião dos CAs - Consultores", "morning-meeting"],
      ["Reunião de Oração dos Coordenadores e CAs", "leader-meeting"],
      ["Reunião Coordenadores e CAs", "leader-meeting"],
      ["Reunião de Testemunho", "testimonies"],
      ["Reuniões de Testemunhos", "testimonies"],
      ["Show de Variedades", "variety-show"],
      ["Ensaio do Show de Variedades", "variety-show-rehearsal"],
      ["Programa Musical", "musical-devotional"],
      ["Ensaio do Programa Musical", "musical-rehearsal"],
      ["Almoço e Ensaio do Programa Musical", "meal-musical"],
      ["O Que Vou Levar para Casa", "take-home"],
      ["Serão Vespertino Educação e Autossuficiência", "education-devotional"],
      [
        "Contagem / Higiene Pessoal / Hora do Silêncio / Estudo Pessoal",
        "count-silence",
      ],
      ["Check-in e Almoço", "check-in"],
      ["Baile", "dance"],
      ["Preparação de faixas e grito de guerra", "flags"],
      ["Manhã de Jogos e Gritos de Guerra", "games-morning"],
      ["História da Família - Family Search", "family-search"],
      ["FamilySearch", "family-search"],
      ["Orientações para o baile", "dance-guidelines"],
      ["Atividade Conecte se", "connect"],
      ["Slides", "slides"],
    ];

    for (const [title, contentId] of cases) {
      const entry = resolveHandbookEntry({
        title,
        start_time: "2027-02-06T12:00:00-03:00",
      });
      expect(entry?.id, title).toBe(contentId);
    }
  });

  it("resolves ambiguous shortened titles by date", () => {
    expect(
      resolveHandbookEntry({
        title: "Reunião dos CAs e Consultores",
        start_time: "2027-02-05T20:30:00-03:00",
      })?.id
    ).toBe("day-zero-meetings");

    expect(
      resolveHandbookEntry({
        title: "Reunião dos CAs e Consultores",
        start_time: "2027-02-08T07:45:00-03:00",
      })?.id
    ).toBe("morning-meeting");

    expect(
      resolveHandbookEntry({
        title: "Serão Vespertino do Casal Diretor",
        start_time: "2027-02-08T14:00:00-03:00",
      })?.id
    ).toBe("education-devotional");

    expect(
      resolveHandbookEntry({
        title: "Serão Vespertino do Casal Diretor",
        start_time: "2027-02-09T14:00:00-03:00",
      })?.id
    ).toBe("family-devotional");
  });

  it("returns null for an activity without specific instructions", () => {
    expect(
      resolveHandbookEntry({
        title: "Acordar e Se preparar para o dia",
        start_time: "2027-02-07T07:00:00-03:00",
      })
    ).toBeNull();
  });
});

describe("handbook coverage", () => {
  it("has a rule for every scheduled activity", () => {
    const missing = AGENDA_SCHEDULE.filter(
      (event) => !findHandbookRule(event.title, event.date)
    ).map((event) => `${event.date} — ${event.title}`);

    expect(missing).toEqual([]);
  });

  it("resolves actual content for every activity that has manual instructions", () => {
    const intentionallyEmpty = new Set([
      "acordar e se preparar para o dia",
      "saida dos participantes",
      "staff deve se recolher",
    ]);

    const missing = AGENDA_SCHEDULE.filter((event) => {
      const entry = resolveHandbookEntry({
        title: event.title,
        start_time: `${event.date}T${event.start}:00-03:00`,
      });
      return (
        !entry && !intentionallyEmpty.has(normalizeHandbookTitle(event.title))
      );
    }).map((event) => `${event.date} — ${event.title}`);

    expect(missing).toEqual([]);
  });

  it("only leaves the three confirmed activities without manual instructions", () => {
    const emptyTitles = new Set([
      "Acordar e Se preparar para o dia",
      "Saída dos Participantes",
      "Staff deve se recolher",
    ]);

    const empty = new Set(
      AGENDA_SCHEDULE.filter(
        (event) =>
          !resolveHandbookEntry({
            title: event.title,
            start_time: `${event.date}T${event.start}:00-03:00`,
          })
      ).map((event) => event.title)
    );

    expect([...empty].sort()).toEqual([...emptyTitles].sort());
  });

  it("keeps every referenced content id valid", () => {
    const missing = HANDBOOK_EVENT_RULES.flatMap((rule) =>
      rule.contentId && !getHandbookContent(rule.contentId)
        ? [rule.contentId]
        : []
    );

    expect(missing).toEqual([]);
  });

  it("keeps every content entry populated and referenced", () => {
    const referenced = new Set(
      HANDBOOK_EVENT_RULES.flatMap((rule) =>
        rule.contentId ? [rule.contentId] : []
      )
    );

    expect(
      HANDBOOK_CONTENT.filter((entry) => !referenced.has(entry.id))
    ).toEqual([]);

    for (const entry of HANDBOOK_CONTENT) {
      expect(entry.title.length, entry.id).toBeGreaterThan(0);
      expect(entry.pages.length, entry.id).toBeGreaterThan(0);
      expect(
        entry.pages.every((page) => page >= 1 && page <= 223),
        entry.id
      ).toBe(true);
      expect(
        (entry.overview?.length ?? 0) + Object.keys(entry.sections).length,
        entry.id
      ).toBeGreaterThan(0);
    }
  });

  it("uses unique content ids", () => {
    const ids = HANDBOOK_CONTENT.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("does not define overlapping generic rules for the same title", () => {
    const owners = new Map<string, number>();
    const duplicates: string[] = [];

    HANDBOOK_EVENT_RULES.forEach((rule, index) => {
      if (rule.dates) return;
      for (const title of rule.titles) {
        const normalized = normalizeHandbookTitle(title);
        const owner = owners.get(normalized);
        if (owner !== undefined && owner !== index) {
          duplicates.push(title);
        } else {
          owners.set(normalized, index);
        }
      }
    });

    expect([...new Set(duplicates)]).toEqual([]);
  });
});
