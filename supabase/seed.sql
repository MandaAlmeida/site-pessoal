-- Dados do site (perfil, experiências e roadmap), tirados do currículo.
-- Rode depois das migrations e de criar seu usuário em Authentication → Users.
-- O perfil fica ligado ao primeiro usuário do Auth (o dono do site).

insert into public.profiles (id, full_name, greeting, title, headline, bio, about, location, socials)
select
  u.id,
  'Amanda de Almeida Fonseca',
  'Oi! Eu sou a',
  'dev full stack 👩‍💻',
  'Hoje, desenvolvo **web, mobile e APIs** e integro **Inteligência Artificial** em aplicações Full Stack.',
  'Desenvolvedora Full Stack com experiência em aplicações web e mobile, APIs REST e bancos de dados, usando React, Next.js, TypeScript, Node.js, NestJS, React Native, Python e FastAPI.',
  E'Sou **desenvolvedora Full Stack** e trabalho com aplicações web e mobile, APIs REST e integrações com bancos de dados, usando React, Next.js, TypeScript, Node.js, NestJS, React Native, Python e FastAPI.\n\n'
    || E'Tenho experiência profissional na DataSide, onde entrei pelo programa Acelera Jovem e fui promovida a desenvolvedora júnior, e em projetos freelancer, atuando do levantamento de requisitos ao desenvolvimento, testes e deploy. Atualmente também trabalho na integração de soluções de **Inteligência Artificial** em aplicações Full Stack.\n\n'
    || 'Sou formada em Análise e Desenvolvimento de Sistemas pela Unopar e fiz cursos de desenvolvimento Full Stack na Gama Academy e na M3 Academy, além de Node.js na Rocketseat.',
  'Sete Lagoas, MG',
  '[{"platform": "email", "url": "mailto:almeidafonseca14@gmail.com"}]'::jsonb
from auth.users u
order by u.created_at
limit 1
on conflict (id) do update set
  full_name = excluded.full_name,
  greeting  = excluded.greeting,
  title     = excluded.title,
  headline  = excluded.headline,
  bio       = excluded.bio,
  about     = excluded.about,
  location  = excluded.location,
  socials   = excluded.socials;

insert into public.experiences (company, role, location, start_date, end_date, description, achievements, position)
values
  ('DataSide', 'Desenvolvedora Full Stack Júnior', null, '2026-03-01', null,
   'Promovida a partir do programa Acelera Jovem após 1 ano de atuação na empresa.',
   array[
     'Desenvolvo e mantenho aplicações Full Stack com NestJS, React, React Native, Python e FastAPI, do back-end à interface',
     'Construo e evoluo APIs REST com Node.js, NestJS, Prisma e FastAPI, incluindo modelagem de dados em PostgreSQL e MongoDB',
     'Contribuo para a evolução contínua do Belake IA, integrando modelos de Inteligência Artificial para automação de fluxos de trabalho',
     'Escrevo testes unitários com Jest como prática padrão de qualidade antes de cada entrega',
     'Colaboro em squad ágil (Scrum), com Git/Git Flow, code review e entregas contínuas'
   ],
   0),
  ('Freelancer', 'Desenvolvedora Full Stack', 'Autônoma', '2025-05-01', null,
   null,
   array[
     'Desenvolvi sozinha, do levantamento de requisitos ao deploy, uma plataforma web de gestão para prestadores de serviço (React + Firebase), com cadastro de clientes, controle de pagamentos e notas',
     'Criei landing page voltada à captação de leads, com foco em performance e integração com ferramentas de marketing',
     'Desenvolvi aplicativo mobile em React Native para clínica odontológica, cobrindo cadastro de pacientes, agendamento e histórico de atendimentos',
     'Responsável por todo o ciclo de vida dos projetos — arquitetura, desenvolvimento, deploy e suporte pós-entrega — atuando diretamente com os clientes'
   ],
   1),
  ('DataSide', 'Desenvolvedora Full Stack — Acelera Jovem', null, '2025-03-01', '2026-03-01',
   null,
   array[
     'Desenvolvi APIs com Node.js, Prisma e NestJS e páginas web em React integradas ao back-end',
     'Refatorei e modernizei back-end legado em Python e desenvolvi aplicação mobile em React Native',
     'Apliquei testes unitários com Jest e versionamento com Git em ambiente de squad ágil (Scrum)'
   ],
   2);

-- Logo e cor da marca (a logo fica em public/logos).
update public.experiences set logo_url = '/logos/dataside.png', brand_color = '#0074ff' where company = 'DataSide';

-- Roadmap: trilha de dev full stack do zero ao pleno. Cada fase (category) vira um nó;
-- cada item tem subtópicos que você marca direto no site, logada.
insert into public.roadmap_items (title, description, category, emoji, status, position, subtopics)
values
  -- 1. Fundamentos
  ('Lógica e algoritmos', 'A base para resolver qualquer problema com código.', '1. Fundamentos', '🧠', 'studying', 0,
   '[{"title":"Variáveis, condicionais e laços","done":true},{"title":"Funções e recursão","done":true},{"title":"Big O e complexidade","done":false},{"title":"Arrays, pilhas e filas","done":false},{"title":"Hash maps, árvores e grafos","done":false},{"title":"Busca e ordenação","done":false}]'::jsonb),
  ('Web e ferramentas', 'Como a internet funciona e as ferramentas do dia a dia.', '1. Fundamentos', '🌐', 'studying', 1,
   '[{"title":"HTTP, DNS e cliente/servidor","done":true},{"title":"Git, branches e pull requests","done":true},{"title":"Git Flow e code review","done":true},{"title":"Terminal e Linux básico","done":true},{"title":"Status codes, cookies e CORS a fundo","done":false}]'::jsonb),
  -- 2. Front-end
  ('HTML, CSS e JavaScript', 'Páginas semânticas, responsivas e interativas.', '2. Front-end', '🎨', 'studying', 2,
   '[{"title":"HTML semântico","done":true},{"title":"Flexbox, Grid e responsividade","done":true},{"title":"Tailwind, Sass e Styled Components","done":true},{"title":"JavaScript ES6+ e DOM","done":true},{"title":"Assincronismo: Promises e async/await","done":true},{"title":"Acessibilidade (WCAG)","done":false}]'::jsonb),
  ('React e TypeScript', 'Interfaces componentizadas e tipadas.', '2. Front-end', '⚛️', 'studying', 3,
   '[{"title":"TypeScript: tipos, generics e utilitários","done":true},{"title":"Componentes, props e estado","done":true},{"title":"Hooks e Context API","done":true},{"title":"Formulários e consumo de APIs","done":true},{"title":"Gerenciamento de estado (Zustand/Redux)","done":false},{"title":"Testes de componentes (Testing Library)","done":false}]'::jsonb),
  ('Next.js e performance', 'Renderização no servidor, SEO e velocidade.', '2. Front-end', '▲', 'studying', 4,
   '[{"title":"App Router e Server Components","done":true},{"title":"SSR, SSG e ISR","done":true},{"title":"SEO e metadata","done":true},{"title":"Core Web Vitals","done":false},{"title":"Cache e otimização de imagens","done":false}]'::jsonb),
  -- 3. Back-end
  ('Node.js e APIs REST', 'APIs bem desenhadas, validadas e documentadas.', '3. Back-end', '🟢', 'studying', 5,
   '[{"title":"Node.js e event loop","done":true},{"title":"Express: rotas e middlewares","done":true},{"title":"Design de APIs REST","done":true},{"title":"Validação e tratamento de erros","done":true},{"title":"Documentação com OpenAPI/Swagger","done":false},{"title":"Paginação, filtros e versionamento","done":false}]'::jsonb),
  ('NestJS e Python', 'Frameworks para back-ends organizados.', '3. Back-end', '🐱', 'studying', 6,
   '[{"title":"NestJS: módulos e injeção de dependência","done":true},{"title":"Guards, pipes e interceptors","done":true},{"title":"Python e FastAPI","done":true},{"title":"WebSockets e webhooks","done":true},{"title":"Jobs e tarefas agendadas","done":false}]'::jsonb),
  ('Autenticação e segurança', 'Proteger usuários e dados.', '3. Back-end', '🔐', 'studying', 7,
   '[{"title":"JWT e sessões","done":true},{"title":"OAuth 2.0 e login social","done":false},{"title":"Controle de acesso (RBAC)","done":false},{"title":"OWASP Top 10","done":false},{"title":"Gestão de secrets e variáveis","done":false}]'::jsonb),
  -- 4. Banco de dados
  ('SQL e modelagem', 'Dados bem modelados e consultas eficientes.', '4. Banco de dados', '🐘', 'studying', 8,
   '[{"title":"SQL: joins, agregações e subqueries","done":true},{"title":"Modelagem e normalização","done":true},{"title":"PostgreSQL","done":true},{"title":"Prisma ORM e migrations","done":true},{"title":"Transações e isolamento","done":false},{"title":"Índices e EXPLAIN","done":false}]'::jsonb),
  ('NoSQL e cache', 'Quando e como sair do relacional.', '4. Banco de dados', '🍃', 'studying', 9,
   '[{"title":"MongoDB e agregações","done":true},{"title":"Firebase","done":true},{"title":"Redis e estratégias de cache","done":false},{"title":"Busca full-text","done":false}]'::jsonb),
  -- 5. Qualidade e DevOps
  ('Testes e código limpo', 'Código confiável e fácil de manter.', '5. Qualidade e DevOps', '🧪', 'studying', 10,
   '[{"title":"Testes unitários com Jest","done":true},{"title":"Testes de integração","done":false},{"title":"Testes E2E (Playwright)","done":false},{"title":"Clean Code","done":false},{"title":"SOLID","done":false},{"title":"Design patterns","done":false}]'::jsonb),
  ('Docker, CI/CD e cloud', 'Do código à produção com segurança.', '5. Qualidade e DevOps', '🐳', 'studying', 11,
   '[{"title":"Docker e docker compose","done":true},{"title":"Deploy: Vercel, Railway e Render","done":true},{"title":"Azure e Firebase","done":true},{"title":"CI/CD com GitHub Actions","done":false},{"title":"Logs, métricas e alertas","done":false}]'::jsonb),
  -- 6. Rumo ao pleno
  ('IA aplicada', 'Levar modelos de IA para produtos reais.', '6. Rumo ao pleno', '🤖', 'studying', 12,
   '[{"title":"Integração com APIs de LLMs","done":true},{"title":"Automação de fluxos com IA","done":true},{"title":"Engenharia de prompt","done":false},{"title":"RAG e embeddings","done":false},{"title":"Avaliação e custos de modelos","done":false}]'::jsonb),
  ('Arquitetura e system design', 'Decisões técnicas que escalam.', '6. Rumo ao pleno', '🏛️', 'next', 13,
   '[{"title":"Arquitetura em camadas e hexagonal","done":false},{"title":"DDD e monolito modular","done":false},{"title":"Mensageria e filas (RabbitMQ/Kafka)","done":false},{"title":"Microsserviços: quando usar","done":false},{"title":"System design: escalabilidade e trade-offs","done":false}]'::jsonb),
  ('Postura de pleno', 'Autonomia técnica e impacto no time.', '6. Rumo ao pleno', '🤝', 'studying', 14,
   '[{"title":"Levantamento de requisitos","done":true},{"title":"Code review","done":true},{"title":"Estimativas e quebra de tarefas","done":false},{"title":"Documentação técnica (ADRs)","done":false},{"title":"Mentoria de devs iniciantes","done":false}]'::jsonb);

-- Fase de inglês do roadmap: do B1 ao intermediário avançado (B2), mirando o C1.
-- Entra no fim da trilha (depois do maior position existente), sem apagar nada.
insert into public.roadmap_items (title, description, category, emoji, status, position, subtopics)
select v.title, v.description, '7. Inglês (B1 → B2)', v.emoji, v.status::public.roadmap_status,
       (select coalesce(max(position), -1) from public.roadmap_items) + 1 + v.ord, v.subtopics
from (values
  (0, 'Gramática B1 → B2', 'A base para montar frases mais longas e naturais.', '🧱', 'studying',
   '[{"title":"Presente e passado simples e contínuo","done":true},{"title":"Present perfect vs past simple","done":false},{"title":"Condicionais (1st, 2nd e 3rd)","done":false},{"title":"Voz passiva","done":false},{"title":"Modal verbs (should, might, must, could)","done":false},{"title":"Relative clauses (who, which, that)","done":false},{"title":"Reported speech","done":false}]'::jsonb),
  (1, 'Leitura técnica', 'Ler documentação e conteúdo técnico sem tradutor.', '📖', 'studying',
   '[{"title":"Documentação oficial de libs e frameworks","done":true},{"title":"Issues e discussões no GitHub","done":true},{"title":"Artigos e blogs de engenharia","done":false},{"title":"Um livro técnico inteiro em inglês","done":false},{"title":"Skimming e scanning (leitura rápida)","done":false}]'::jsonb),
  (2, 'Listening', 'Entender conversas e talks na velocidade real.', '🎧', 'next',
   '[{"title":"Podcasts de tecnologia (Syntax, Changelog)","done":false},{"title":"Talks de conferência com legenda em inglês","done":false},{"title":"Talks e vídeos sem legenda","done":false},{"title":"Sotaques diferentes (americano, britânico, indiano)","done":false},{"title":"Reuniões e calls em inglês","done":false}]'::jsonb),
  (3, 'Conversação', 'Falar com fluidez sobre trabalho e dia a dia.', '🗣️', 'next',
   '[{"title":"Shadowing diário (repetir áudios em voz alta)","done":false},{"title":"Conversação semanal com professor ou nativo","done":false},{"title":"Falar sobre meus projetos e meu trabalho","done":false},{"title":"Daily/standup em inglês","done":false},{"title":"Explicar decisões técnicas e trade-offs","done":false},{"title":"Pronúncia: th, r, vogais longas e curtas","done":false}]'::jsonb),
  (4, 'Escrita profissional', 'Escrever com clareza no dia a dia de dev.', '✍️', 'next',
   '[{"title":"Commits e descrições de PR","done":false},{"title":"Comentários de code review","done":false},{"title":"Issues, README e documentação","done":false},{"title":"Mensagens no Slack e e-mails","done":false},{"title":"Artigo técnico em inglês","done":false}]'::jsonb),
  (5, 'Inglês para entrevistas', 'Chegar pronta para vagas internacionais.', '💼', 'next',
   '[{"title":"Pitch: “Tell me about yourself”","done":false},{"title":"Perguntas comportamentais (método STAR)","done":false},{"title":"Pensar em voz alta numa entrevista técnica","done":false},{"title":"Perguntas para o recrutador e negociação","done":false},{"title":"Mock interviews em inglês","done":false}]'::jsonb),
  (6, 'Vocabulário e medição de nível', 'Expandir vocabulário e acompanhar a evolução.', '🎯', 'next',
   '[{"title":"Vocabulário de tecnologia e negócios","done":false},{"title":"Collocations e phrasal verbs comuns","done":false},{"title":"Flashcards diários (Anki)","done":false},{"title":"Teste de nivelamento (EF SET)","done":false},{"title":"Simulado B2 (Cambridge FCE ou TOEFL)","done":false},{"title":"Meta seguinte: C1","done":false}]'::jsonb)
) as v(ord, title, description, emoji, status, subtopics);
