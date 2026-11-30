# Banco de dados

A aplicação utiliza PostgreSQL com a extensão [pgvector](https://github.com/pgvector/pgvector) para armazenamento e busca vetorial, utilizando [@fastify/postgres](https://github.com/fastify/fastify-postgres) para gerenciamento das conexões e execução de consultas SQL.

## Diagrama de Entidade-Relacionamento

![Diagrama de Entidade-Relacionamento](../assets/der.png)

## Inicialização

O banco de dados é disponibilizado localmente através do Docker Compose, utilizando a imagem `pgvector/pgvector`.

O arquivo `init.sql`, localizado na raiz do projeto, é responsável por habilitar a extensão pgvector e criar as tabelas da aplicação.

| Comando                        | Descrição                                |
| ------------------------------ | ---------------------------------------- |
| `docker compose up -d`         | Inicia o banco de dados                  |
| `docker compose down`          | Encerra o container                      |
| `docker compose logs postgres` | Consulta os logs do PostgreSQL           |
| `docker compose down -v`       | Remove o container e os volumes de dados |

> O arquivo `init.sql` é executado automaticamente apenas na primeira inicialização do volume. Nesta versão, não é utilizada uma ferramenta de migrations.

## Tabelas principais

| Tabela          | Descrição                                                                             |
| --------------- | ------------------------------------------------------------------------------------- |
| `knowledges`    | Armazenamento dos chunks de conhecimento, embeddings, namespaces e arquivos de origem |
| `conversations` | Identificação e gerenciamento das conversas                                           |
| `messages`      | Histórico de mensagens das conversas (`user`, `assistant`)                            |

## Armazenamento e busca vetorial

A extensão pgvector permite armazenar embeddings diretamente no PostgreSQL e realizar buscas por similaridade semântica.

| Configuração                    | Valor                    |
| ------------------------------- | ------------------------ |
| Extensão                        | pgvector                 |
| Modelo de embedding             | `text-embedding-3-small` |
| Dimensões                       | 1536                     |
| Tipo da coluna                  | `VECTOR(1536)`           |
| Métrica de distância            | Cosseno                  |
| Operador de distância           | `<=>`                    |
| Chunks recuperados por consulta | 5                        |
| Estratégia de chunking          | Separação por frases     |

As buscas consideram apenas conhecimentos ativos pertencentes ao namespace informado na requisição.

## Contexto conversacional

As conversas são identificadas por UUID e possuem seu histórico de mensagens armazenado no PostgreSQL.

| Configuração                      | Valor                |
| --------------------------------- | -------------------- |
| Identificador                     | UUID                 |
| Histórico utilizado como contexto | Últimas 10 mensagens |
| Roles disponíveis                 | `user`, `assistant`  |
| Vinculação com usuários           | Não implementada     |

## Variáveis de ambiente

| Variável       | Descrição                          |
| -------------- | ---------------------------------- |
| `DATABASE_URL` | String de conexão com o PostgreSQL |

Exemplo de configuração local:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/jarvis
```

## Gerenciamento de conexões

O gerenciamento das conexões é realizado pelo `@fastify/postgres`, utilizando o pool de conexões do driver `pg`.

| Funcionalidade  | Descrição                                     |
| --------------- | --------------------------------------------- |
| `pg.query()`    | Execução de consultas SQL parametrizadas      |
| `pg.transact()` | Execução de operações dentro de uma transação |
| Connection Pool | Gerenciamento e reutilização das conexões     |

As transações são utilizadas durante a ingestão de conhecimento e a persistência das conversas e mensagens, garantindo a atomicidade dessas operações.
