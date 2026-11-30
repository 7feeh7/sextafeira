# sextafeira

[![License](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

Este projeto implementa um sistema RAG (Retrieval-Augmented Generation) utilizando Node.js, TypeScript, Fastify, PostgreSQL com pgvector e OpenAI.

A aplicação permite ingerir bases de conhecimento, realizar buscas semânticas e gerar respostas contextualizadas utilizando modelos de inteligência artificial, mantendo o histórico das conversas.

## Tecnologias

<p>
  <a href="https://nodejs.org/en/" target="_blank"><img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" /></a>
  <a href="https://fastify.dev/" target="_blank"><img src="https://img.shields.io/badge/Fastify-000000?style=flat-square&logo=fastify&logoColor=white" alt="Fastify" /></a>
  <a href="https://biomejs.dev/pt-br/" target="_blank"><img src="https://img.shields.io/badge/Biome-60A5FA?style=flat-square&logo=biome&logoColor=white" alt="Biome" /></a>
  <a href="https://swagger.io/" target="_blank"><img src="https://img.shields.io/badge/Swagger-85EA2D?style=flat-square&logo=swagger&logoColor=black" alt="Swagger" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" /></a>
  <a href="https://github.com/pgvector/pgvector"><img src="https://img.shields.io/badge/pgvector-336791?style=flat-square" alt="pgvector" /></a>
  <a href="https://openai.com/"><img src="https://img.shields.io/badge/OpenAI-000000?style=flat-square&logo=openai&logoColor=white" alt="OpenAI" /></a>
  <a href="https://getpino.io/"><img src="https://img.shields.io/badge/Pino-687634?style=flat-square&logo=pino&logoColor=white" alt="Pino" /></a>
</p>

## Arquitetura

Abaixo, um diagrama simplificado:

![Diagrama de arquitetura](assets/architecture.png)

## Diagrama de Entidade-Relacionamento

![Diagrama de Entidade-Relacionamento](assets/der.png)

## Instalação

> OBS: E NECESSARIO CONFIGURAR O ARQUIVO .ENV

1.  Clonar o repositório:

    ```bash
    git clone https://github.com/7feeh7/sextafeira.git
    ```

2.  Instalando as dependências:

    ```bash
    yarn install
    ```

3.  Rodar o banco localmente com docker ou configure uma string de conexão externa no .ENV

    ```bash
    docker-compose -up
    ```

4.  Inicie o servidor local:

    ```bash
    yarn run start:dev
    ```

## Documentação

- [Banco de dados](./docs/database.md)

## Contribuindo

Contribuições para o projeto são bem vindas! Pra contribuir com o projeto, siga estas etapas:

1. De um fork no repositorio.
2. Crie uma nova branch para sua feature ou bug fix.
3. Faça suas alterações, confirmando e pressionando conforme necessário.
4. Envie uma solicitação pull com uma descrição detalhada de suas alterações.

## Contato

Para qualquer dúvida ou consulta, entre em contato com [F-softtech](mailto:felipe.pires.soaresti@gmail.com).

Sinta-se à vontade para entrar em contato conosco se tiver algum comentário, sugestão ou se encontrar algum problema ao usar a sextafeira. Sua opinião é valiosa para nós e nos ajuda a melhorar a aplicação.

