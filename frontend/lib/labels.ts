const LABELS: Record<string, string> = {
  email: "E-mail",
  chat: "Chat",
  phone: "Telefone",
  open: "Aberto",
  in_progress: "Em andamento",
  closed: "Fechado",
  low: "Baixa",
  medium: "Média",
  high: "Alta",
};

export function label(value: string): string {
  return LABELS[value] ?? value;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}
