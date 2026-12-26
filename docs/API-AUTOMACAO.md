# API de Automação de Cursos

Endpoints autenticados por token Bearer para cadastro e atualização automatizada de cursos (ex.: agente externo Muse), sem depender de sessão/cookie do painel `/admin`.

## Autenticação

Envie o header abaixo em **todas** as requisições para `/api/automation/*`:

```http
Authorization: Bearer <AUTOMATION_API_KEY>
```

- A variável de ambiente `AUTOMATION_API_KEY` deve ser configurada na Vercel (valor longo e aleatório).
- Se `AUTOMATION_API_KEY` não estiver definida no servidor, todas as rotas de automação retornam `401 Unauthorized` (automação desligada).
- A verificação é feita em tempo constante (`crypto.timingSafeEqual`).

---

## Slugs de categoria válidos (`categorySlug`)

| `categorySlug` | Rótulo exibido |
|---|---|
| `evolucao-progressao` | Cursos de Evolução / Progressão Funcional |
| `aperfeicoamento` | Cursos de Aperfeiçoamento ou Atualização |
| `ensino-medio` | Ensino Médio (Aceleração / EJA) |
| `cursos-tecnicos` | Cursos Técnicos |
| `sequenciais` | Cursos Sequenciais |
| `tecnologos` | Cursos Superiores de Tecnologia (Tecnólogos) |
| `bacharelado` | Cursos Superiores de Bacharelado |
| `licenciatura` | Cursos Superiores de Licenciatura |
| `pos-graduacao-e-mba` | Pós-Graduação e MBA |

Se um `categorySlug` inválido for enviado, a API responde `400 Bad Request` com `validCategorySlugs`.

---

## Endpoints

### 1. `GET /api/automation/courses`

Lista todos os cursos cadastrados no Neon (incluindo `downloadUrl`, `isForSale`, `status` e `publicUrl`) para conferência antes de enviar atualizações.

```bash
curl -sS https://SEU-DOMINIO/api/automation/courses \
  -H "Authorization: Bearer $AUTOMATION_API_KEY"
```

---

### 2. `POST /api/automation/upload`

Faz upload de uma imagem (`JPG`, `PNG`, `WebP` ou `AVIF`, até **4 MB**) usando `media-repo` (armazenada em `media_assets` no Neon) e retorna `{ "url": "/api/media/<uuid>" }` para uso em `images[]`.

```bash
curl -sS -X POST https://SEU-DOMINIO/api/automation/upload \
  -H "Authorization: Bearer $AUTOMATION_API_KEY" \
  -F "file=@./capa-curso.webp"
```

Resposta (`200 OK`):

```json
{
  "url": "/api/media/00000000-0000-0000-0000-000000000000"
}
```

---

### 3. `POST /api/automation/courses`

Cria ou atualiza (**upsert**) um curso pelo par `(categorySlug + slug do nome)`. Reenviar o mesmo curso atualiza o registro existente sem duplicar.

- `201 Created` quando o curso é criado.
- `200 OK` quando um curso existente é atualizado.

#### Exemplo completo de payload

```json
{
  "name": "MBA em Gestão Escolar",
  "categorySlug": "pos-graduacao-e-mba",
  "shortDescription": "Especialização voltada à liderança e gestão de instituições de ensino.",
  "longDescription": "Descrição detalhada do curso, módulos da apostila, público-alvo e orientações de estudo.",
  "duration": "6 meses",
  "workload": "360h",
  "area": "Educação",
  "priceCents": 19900,
  "downloadUrl": "https://drive.google.com/drive/folders/EXEMPLO",
  "isForSale": true,
  "status": "ativo",
  "images": [
    {
      "imageUrl": "/api/media/00000000-0000-0000-0000-000000000000",
      "altText": "Capa do MBA em Gestão Escolar"
    }
  ]
}
```

#### Validações
- `name`: obrigatório (string não vazia).
- `categorySlug`: obrigatório e precisa existir na tabela acima.
- `priceCents`: inteiro `>= 0` (em centavos) ou `null`.
- `status`: `"ativo"` ou `"inativo"` (padrão `"ativo"`).
- `images`: array opcional (até 5 imagens persistidas; a primeira é a capa).
- `downloadUrl`: **nunca** é retornado em rotas públicas (somente em `/api/admin/*`, `/api/automation/*` e em `/pedido/[token]` após pagamento confirmado).

#### Exemplo de resposta

```json
{
  "action": "created",
  "publicUrl": "/cursos/pos-graduacao-e-mba/mba-em-gestao-escolar",
  "course": {
    "id": "uuid-do-curso",
    "categorySlug": "pos-graduacao-e-mba",
    "slug": "mba-em-gestao-escolar",
    "name": "MBA em Gestão Escolar",
    "isForSale": true,
    "status": "ativo",
    "priceCents": 19900,
    "images": []
  }
}
```

---

### 4. `POST /api/automation/courses/bulk`

Recebe `{ "courses": [...] }` (**máximo de 50 cursos por chamada**), faz upsert item a item sem abortar o lote inteiro em caso de erro individual e invalida o cache do catálogo uma única vez ao final.

```bash
curl -sS -X POST https://SEU-DOMINIO/api/automation/courses/bulk \
  -H "Authorization: Bearer $AUTOMATION_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "courses": [
      {
        "name": "Curso A",
        "categorySlug": "cursos-tecnicos",
        "priceCents": 4990,
        "isForSale": false,
        "status": "inativo",
        "images": []
      },
      {
        "name": "Curso B",
        "categorySlug": "categoria-invalida",
        "priceCents": 4990
      }
    ]
  }'
```

Resposta (`200 OK`):

```json
{
  "summary": { "total": 2, "created": 1, "updated": 0, "failed": 1 },
  "results": [
    {
      "index": 0,
      "status": "created",
      "id": "uuid",
      "name": "Curso A",
      "categorySlug": "cursos-tecnicos",
      "slug": "curso-a",
      "publicUrl": "/cursos/cursos-tecnicos/curso-a"
    },
    {
      "index": 1,
      "status": "error",
      "error": "categorySlug inválido (\"categoria-invalida\"). Use um dos slugs válidos.",
      "validCategorySlugs": ["evolucao-progressao", "aperfeicoamento", "..."]
    }
  ]
}
```
