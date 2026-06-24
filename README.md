# CineVault — Front-end

SPA (Single Page Application) do catalogo de filmes CineVault, desenvolvida com HTML, CSS e JavaScript puro.

---

## Estrutura de arquivos

```
cinevault-frontend/
├── index.html   → estrutura e marcação da página
├── style.css    → toda a estilização visual
├── script.js    → toda a lógica de interação com a API
└── README.md
```

A separação em três arquivos segue o padrão de mercado: estrutura (HTML), apresentação (CSS) e comportamento (JavaScript) ficam em camadas independentes, o que facilita manutenção e leitura do código.

---

## Descricao

Interface visual completa para o CineVault. Permite visualizar, buscar, filtrar, adicionar, editar e avaliar filmes, tudo sem recarregar a pagina. O design tem tema escuro com destaque em dourado, inspirado em plataformas de streaming.

---

## Como executar

### Pré-requisitos

- Navegador moderno (Chrome, Firefox, Edge, Safari)
- API do CineVault rodando em http://localhost:5000

### Passos

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/cinevault-frontend.git
cd cinevault-frontend

# 2. Abra o arquivo diretamente no navegador
# No Linux/Mac:
open index.html

# No Windows:
start index.html
```

O front-end deve ser aberto diretamente no navegador como arquivo local, sem necessidade de servidor, extensoes ou dependencias adicionais.

---

## Funcionalidades Básicas

- Catalogo em grid com poster, nota e genero de cada filme
- Hero dinamico exibindo o filme mais bem avaliado com fundo desfocado
- Barra de estatisticas com total de filmes, nota media, generos e avaliacoes
- Filtro por genero na sidebar com carregamento dinamico da API
- Ordenacao por titulo, nota ou ano
- Busca em tempo real por titulo com debounce
- Modal de detalhes com poster, sinopse, creditos e avaliacoes
- Formulario de edicao abre dentro do proprio modal, sem trocar de tela
- Sistema de avaliacoes com nota e comentario por usuario
- Cadastro de novos filmes via formulario completo
- Exclusao com confirmacao
- Notificacoes de feedback para todas as acoes
- Design responsivo para mobile

---

## Rotas da API consumidas

| Acao           | Método | Rota                        |
|----------------|--------|-----------------------------|
| Listar filmes  | GET    | /buscar_filmes              |
| Buscar titulo  | GET    | /buscar_filme_titulo?q=     |
| Ver detalhes   | GET    | /buscar_filme/id            |
| Cadastrar      | POST   | /cadastrar_filme            |
| Editar         | PUT    | /atualizar_filme/id         |
| Excluir        | DELETE | /deletar_filme/id           |
| Avaliar        | POST   | /avaliar_filme/id           |
| Ver avaliacoes | GET    | /avaliacoes/id              |
| Listar generos | GET    | /generos                    |
| Estatisticas   | GET    | /estatisticas               |

---

## Design

- Paleta: preto profundo #0a0a0c, dourado #e8b84b, superficies em cinza escuro #18181f
- Tipografia: Bebas Neue para titulos em caixa alta, Playfair Display para o hero, Inter para corpo de texto
- Tema cinematografico sem uso de frameworks JavaScript ou bibliotecas de componentes
