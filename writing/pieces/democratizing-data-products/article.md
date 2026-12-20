# Democratize data product creation through domain teams

*A strategy for enterprise teams to federated data product creation without giving up standards, support, or control.*

## Context

Democratizing data product creation is a collaborative effort. It needs buy-in from leadership, from the domains, and from the teams that govern, design, and run the platform. The aim is practical. The organization needs trusted data products, and the teams that know the data should be able to build and support them, without giving up standards, support, or control.

A central team was the right start. Early on, the skills were rare. Parallel-processing frameworks and the data lakes built on them needed specialists who were hard to hire and slow to train. A single central team pooled that talent and got the first analytics and AI solutions out.

The limit later was capacity and domain knowledge. The tools got better, and building a pipeline needed a rare skill set less and less. Demand did not slow down. A central team grows only as fast as it can hire. Business teams understand their data best. A central team cannot hold the detail of every line.

Banks have described the same shape. JPMorgan Chase wrote that the firm "is comprised of multiple lines of business (LOBs) and corporate functions (CFs) that span the organization." CIBC described "deposit and loan data produced by different systems across Retail and Commercial Banking LOBs," and source data for mortgages, lines of credit, and loans. ANZ's Institutional Division wrote that domain teams can "respond more quickly to business needs, creating and iterating on data products without relying on a centralized bottleneck."

The pictures use one of those cases: CIBC's Retail and Commercial Banking lines, with mortgages and lines of credit beside them.

![Before. Retail Banking, Commercial Banking, mortgages, and lines of credit all wait on one central team.](images/02-before-cibc.png)

![After. The same CIBC lines keep their own products on a shared path the center maintains.](images/02-after-cibc.png)

In 2019, Zhamak Dehghani argued that a monolithic data lake owned by one specialized team does not scale with the number of sources and consumers. Her answer, data mesh, moved ownership to the domains and put a self-serve platform underneath them.

## How this came to exist

The response was a platform, and a path, rather than a larger queue. The central team stopped being the only builder. It started vending a workspace a line could request and use, and it kept a paved path for the work that followed.

A paved path settles the questions that have one right answer, so teams spend their time on the ones that do not. A team may still work off the path. The path is the supported way, and it is faster because those choices are already made.

ANZ put the ownership point plainly: "Domain ownership recognizes that the teams generating the data have the deepest understanding of it and are therefore best suited to manage, govern, and share it effectively."

That path did not arrive as a tool purchase. It came from a sequence of shared work: leadership and sponsorship, workstreams, curriculum and certification, vending, and a standing collaboration on standards and ownership.

## Aligning leadership and sponsorship

We did not start with technology. We started with sponsorship.

Leadership committees gave the work a mandate and kept it connected to the business. Business owners and data owners gave each domain one accountable leader. Data governance worked as the liaison. With leadership and the sponsors, governance brought people into the vision and into ownership: who owns the product, who keeps the definitions, and who answers when the product is used.

Capital One described the same duty: "each business domain is responsible for hosting, preparing and serving its data to its own domain and larger audience."

Architecture sat in that conversation from the start. A domain cannot own a product the platform cannot run, and a platform cannot serve a domain whose owner is unnamed.

## Workstreams to align the rollout

An operating-model workstream lined up groups that had never had to agree on how data work gets done. Other workstreams took the rollout itself: who goes first, what a line must have before it builds, and how a later line joins without starting over.

The model that came out of it has four roles: consumers, owners, creators, and platform providers. They pass work around a loop. A consumer looks for a trusted product and, if one exists, uses it without asking anyone. If not, the owner of that domain decides whether the gap is worth filling. A creator builds the product to shared standards and publishes it. The platform provider supplies the tools, policy, and support that make every step possible.

![The operating model is a loop of four roles: consumers, owners, creators, and platform providers.](images/03-operating-model-loop.png)

Two creator roles carry the build. A Data Product Creator is accountable for the data products a business domain needs. Most do this part time, from business-aligned IT. An Enterprise Data Product Creator is a full-time specialist for complex or cross-domain work. Simple, local work stays in the domain. Complex or cross-cutting work goes to the specialist. Owners drive demand. Creators manage supply. A data steward keeps the definitions.

## Curriculum and certification

A platform nobody knows how to use is only a cost. A separate workstream built a curriculum.

It covers the life of a data product in four phases: define and plan, implement, deploy, and operate. For each phase, it names one paved path of technologies. The curriculum was written when coding assistants were already in use, so the lessons assume that help.

Certification is the proof. A person who passes can build on the path and support what they publish. The later cohorts, and the scale they produced, come after the path itself was in place.

## Vending a workspace and paving the path

Architecture and the platform team collaborate on the platform product picks. They choose the workspace, the orchestration, and the support tools a line will actually receive. A pick that architecture cannot defend, or that the platform cannot operate, does not go on the path.

Capital One described the platform side of that bargain: "Self-serve data infrastructure as a platform enables the domain teams to easily own their data products by creating a high-level abstraction of infrastructure that removes the complexity and friction of provisioning and managing the lifecycle of data products."

A creator then meets the path in order.

1. **Workspaces.** One request vends an engineering workspace or an analytical workspace, with the access a team needs to start. A Databricks workspace is the engineering form of that lake in the box.
2. **Orchestration.** Airflow on Astro schedules the work. Plugins handle dependencies across deployments, so one team's pipeline can wait for another's without a manual hand-off.
3. **A data factory.** One route onboards and curates datasets of several flavors, so the first step looks the same for every team.
4. **Support from day one.** Standard operating procedures, monitoring dashboards, and alerting, built for demanding service levels. A product that cannot be supported is not finished.

![A lake in the box, then orchestration, the data factory, standard layers, curation frameworks, and support.](images/04-paved-path.png)

Architecture and the advanced data engineering team build the reusable frameworks behind that path. They containerize the components, so a run is deterministic: the same inputs, the same container, and the same result. A line does not rebuild the engine for each product.

## Standards, catalogs, and ownership

The standards are a continuous collaboration. Governance, architecture, the platform, and the domains keep defining how a product is built.

The standard layer is the shared pattern for ingestion, storage, curation, and publishing, wrapped in guidelines, governance, and guardrails. Guidelines say what good looks like. Governance says who decides. Guardrails stop the mistakes a guideline only warns about.

The curation layer is the reusable framework on top of that pattern. dbt frameworks build bitemporal views, which track change along more than one time dimension. One clock records when something happened. The other records when it was stored. Regulators and auditors ask both questions, and a bitemporal record answers both without a rebuild.

Data governance works with architecture on the catalog definition. They define source-aligned catalogs, which describe data as the source system records it, and domain-aligned catalogs, which describe the data products a domain owns and shares. CIBC's rule fits that split: "Source-aligned data products must be owned by a team that originates the data." A team owns its product. Another team finds that product, reads the data contract, and uses it. Definitions, quality rules, and the contract travel with the product.

![Source-aligned and domain-aligned catalogs, defined by governance and architecture.](images/catalogs.png)

Ownership stays with the line that knows the data. The center keeps the path, the standards, and the liaison work that brings sponsors along. A product without an owner is not ready to share.

## Ten cohorts, and hundreds of creators

The scale came from teaching, repeated. The program ran through ten cohorts. Each cohort had one week of personal training and a capstone. Hundreds of associates graduated as data product creators.

![From curriculum and cohort to certification and a team that can build on the path.](images/05-curriculum-to-certification.png)

Capacity no longer depends only on how fast the central team hires. It grows with every certified creator. Domain knowledge stays with the line that has it. The central team still runs the platform, keeps the standards honest, and teaches.

## A data product life cycle, with AI skills

The same path is now moving into a Data Product Life Cycle, or DPLC. The four phases stay: define and plan, implement, deploy, and operate. A suite of AI skills sits on that life cycle, so the work can run as an agentic process. An associate still owns the product. The skills help define the product, build it on the paved path, deploy it, and operate it, inside the same standards, catalogs, and guardrails.

That is the next form of the same goal. The organization gets trusted data products, built by the teams that know the domain, on a path the center can support, and with skills that can carry more of the life cycle without taking ownership away from the line.

## Sources

Zhamak Dehghani, [How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh](https://martinfowler.com/articles/data-monolith-to-mesh.html), 20 May 2019.

JPMorgan Chase, [How JPMorgan Chase built a data mesh architecture](https://aws.amazon.com/blogs/big-data/how-jpmorgan-chase-built-a-data-mesh-architecture-to-drive-significant-value-to-enhance-their-enterprise-data-platform/), AWS Big Data Blog, 5 May 2021.

CIBC, [Evolving Data Strategy at Major Canadian Bank](https://dzone.com/articles/evolving-data-strategy-at-a-major-canadian-bank), DZone, 28 July 2023.

ANZ Institutional Division, [How ANZ Institutional Division built a federated data platform](https://aws.amazon.com/blogs/big-data/how-anz-institutional-division-built-a-federated-data-platform-to-enable-their-domain-teams-to-build-data-products-to-support-business-outcomes/), AWS Big Data Blog, 4 December 2024.

Capital One, [Introducing data mesh 2.0: A new era of data governance](https://www.capitalone.com/tech/cloud/data-mesh-for-data-governance/), 25 January 2024.
