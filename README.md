# Encaixe — agendamento inteligente

Demonstração de um app web de agendamento online para barbearias, salões e clínicas, com sugestão de melhor horário por IA (heurística que evita furos na agenda). O exemplo usa a fictícia **Barbearia Vintage**.

> **É uma demonstração:** não há backend nem conta de usuário. Todos os dados (agendamentos e o nome do negócio) ficam salvos no `localStorage` do navegador de quem abre a página.

## Funcionalidades

- **Agendamento público em 3 etapas** — serviço, dia/horário e dados do cliente.
- **Horários sempre válidos** — respeita expediente (09:00–19:00), almoço (12:00–13:00), duração de cada serviço, impede agendamento no passado e revalida a disponibilidade antes de gravar (sem horário duplicado).
- **Sugestão do Encaixe IA** — indica o horário livre que menos deixa furos na agenda do dia selecionado.
- **Confirmação pronta pro WhatsApp** — mensagem gerada a cada agendamento, com botão **Copiar confirmação** e link direto `wa.me` para o telefone do cliente.
- **Painel do dono** — agenda do dia com estatísticas (total, ocupação, faturamento previsto e cancelamentos), concluir/cancelar agendamentos e telefone do cliente clicável.
- **Clientes** — lista de clientes únicos a partir dos agendamentos, com telefone e total de agendamentos.
- **Ajustes** — editar o nome do negócio; a mudança aparece no painel, na página de agendamento, na landing e nas mensagens de confirmação.
- **Validação de telefone** — WhatsApp brasileiro com DDD (10 ou 11 dígitos).

## Tecnologias

- HTML, CSS e JavaScript puro (sem frameworks, sem build)
- `localStorage` como camada de dados de demonstração
- Fontes: Space Grotesk, Inter e JetBrains Mono (Google Fonts)

## Como rodar

Abra o `index.html` no navegador ou sirva a pasta com qualquer servidor estático, por exemplo:

```bash
python3 -m http.server 8000
# depois acesse http://localhost:8000
```

## Páginas

| Página | Descrição |
|---|---|
| `index.html` | Landing page do Encaixe |
| `agendar.html` | Agendamento público do cliente |
| `app.html` | Painel do dono (Agenda, Clientes e Ajustes) |

## Autor

Criado por **Órbita Sites** (Léo) — sites, tráfego pago e automação com IA.

- Site: [orbitasites.netlify.app](https://orbitasites.netlify.app)
- Instagram: [@orbitasitestech](https://www.instagram.com/orbitasitestech/)
