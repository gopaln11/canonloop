# Domain teams can build their own data products

*Leadership, domains, governance, architecture, and the platform share the work. Domain teams build and support the products. The center keeps the path.*

Democratizing data product creation is a collaborative effort. It needs buy-in from leadership, from the domains, and from the teams that govern, design, and run the platform. The aim is practical. The organization needs trusted data products, and the teams that know the data should be able to build and support them.

## A central team was the right start

Early on, the skills were rare. Parallel-processing frameworks and the data lakes built on them needed specialists who were hard to hire and slow to train. A single central team pooled that talent and got the first analytics and AI solutions out. That was the right call at the time.

## The limit is capacity and domain knowledge

The tools got better. Assisted development moved to the center of the work, and building a pipeline needed a rare skill set less and less. Demand did not slow down. Every group wanted data products.

A central team has one kind of capacity: its own. Requests grow with every group it serves, while the team grows only as fast as it can hire. Capacity is only half the limit. The other half is domain knowledge. Business teams understand their data best. A central team understands that data less well, and it cannot hold the detail of every domain. Building each product for those teams leaves the knowledge where it started. The teams that know the domain need to be able to build and support the product themselves, on a path the center maintains.

In 2019, Zhamak Dehghani argued that a monolithic data lake owned by one specialized team does not scale with the number of sources and consumers. Her answer, data mesh, moved ownership to the domains and put a self-serve platform underneath them.

![Before and after. On the left, every group queues at one central data team. On the right, domain teams build and support products on a shared paved path.](images/02-central-vs-federated.png)

## From central builder to platform provider

Enterprise data organizations tend to respond the same way. They mature into centers of excellence. They stop being the only builders and start vending platforms: a lake in the box that a group can request and use, with a paved path to follow.

A paved path settles the questions that have one right answer, so teams spend their time on the ones that do not. A team may still work off the path. The path is the supported way, and it is faster because those choices are already made.

## Start with buy-in, not tools

We did not start with technology. We started with sponsorship, and the work stayed collaborative.

Leadership committees gave the work a mandate and kept it connected to the business. Business owners and data owners gave each domain one accountable leader. A data governance role looked after definitions and quality rules day to day. An operating-model workstream lined up groups that had never had to agree on how data work gets done. Platform engineers, data engineers, product managers, governance specialists, architecture, and operations all had a part. No one team could set this alone.

The model that came out of it has four roles: consumers, owners, creators, and platform providers. They pass work around a loop. A consumer looks for a trusted product and, if one exists, uses it without asking anyone. If not, the owner of that domain decides whether the gap is worth filling. A creator builds the product to shared standards and publishes it. The platform provider supplies the tools, policy, and support that make every step possible. Each product a creator publishes is one more thing the next consumer can find alone. That is how access scales past the size of the team answering requests.

![The operating model is a loop of four roles: consumers, owners, creators, and platform providers.](images/03-operating-model-loop.png)

Two creator roles carry the build. A Data Product Creator is accountable for the data products a business domain needs. Most do this part time, from business-aligned IT. An Enterprise Data Product Creator is a full-time specialist for complex or cross-domain work. Simple, local work stays in the domain. Complex or cross-cutting work goes to the specialist. Owners drive demand. Creators manage supply. A data steward keeps the definitions.

## Teach the path before a wider rollout

A platform nobody knows how to use is only a cost. A separate workstream built a curriculum.

It covers the life of a data product in four phases: define and plan, implement, deploy, and operate. For each phase, it names one paved path of technologies. The curriculum was written when coding assistants were already in use, so the lessons assume that help.

Platform engineers, data engineers, product managers, governance specialists, and operations and support teams then built the tools and the shared skills that make the curriculum real. It took years of learning and unlearning. A lot of what a central team knows is habit, and habit does not travel well to many teams.

## Governance and architecture define the catalogs

Data governance and architecture work together on the catalogs. They define source-aligned catalogs, which describe data as the source system records it, and domain-aligned catalogs, which describe the data products a domain owns and shares. A team owns its product. Another team finds that product, reads the data contract, and uses it. Definitions, quality rules, and the contract travel with the product, so sharing does not depend on a private hand-off.

![Source-aligned and domain-aligned catalogs, defined by governance and architecture.](images/catalogs.png)

Guidelines say what good looks like. Governance says who decides. Guardrails stop the mistakes a guideline only warns about.

## The paved path

The paved path is a reusable framework, built with that shared expertise over years. Here is what a creator gets, in the order they meet it.

1. **Workspaces.** One request vends an engineering workspace or an analytical workspace, with the access a team needs to start. A Databricks workspace is the engineering form of that lake in the box.
2. **Orchestration.** Airflow on Astro schedules the work. Plugins handle dependencies across deployments, so one team's pipeline can wait for another's without a manual hand-off.
3. **A data factory.** One route onboards and curates datasets of several flavors, so the first step looks the same for every team.
4. **Standard layers.** Ingestion, storage, curation, and publishing follow one pattern, wrapped in guidelines, governance, and guardrails.
5. **Reusable curation frameworks.** dbt frameworks build bitemporal views, which track change along more than one time dimension. One clock records when something happened. The other records when it was stored. Regulators and auditors ask both questions, and a bitemporal record answers both without a rebuild.
6. **Support from day one.** Standard operating procedures, monitoring dashboards, and alerting, built for demanding service levels. A product that cannot be supported is not finished.

![The six parts of the paved path, from a workspace to support, with guidelines, governance, and guardrails around every step.](images/04-paved-path.png)

None of these is clever on its own. The value is that they arrive together, already agreed with governance, architecture, and operations, so a team never has to pick between them.

The platform team and the advanced data engineering team build these platform products and the reusable components behind them: the workspaces, the orchestration engines, and the monitoring and alerting dashboards.

## Cohorts build the ability to do the work

The last piece is people again. Training runs in cohorts. A pilot of experienced engineers came first. Larger cohorts followed. Each cohort gets a readiness check, a hands-on week in a training environment, and a capstone that shows the team can build on the path. People who pass are certified.

![From curriculum and cohort to certification and a team that can build on the path.](images/05-curriculum-to-certification.png)

Cohort after cohort, domain teams gain people who can build and support their own data products. Capacity no longer depends only on how fast the central team hires. It grows with every team that is certified. Domain knowledge stays with the team that has it.

The central team has not gone away. It runs the platform, keeps the standards honest, and teaches. Domain teams are no longer waiting in a queue. They build what they need, support what they build, and spend their time on what the data tells them.

That was the goal from the start. The organization gets trusted data products, built by the teams that know the domain, on a path the center can support.

## Source

Zhamak Dehghani, [How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh](https://martinfowler.com/articles/data-monolith-to-mesh.html), 20 May 2019.
