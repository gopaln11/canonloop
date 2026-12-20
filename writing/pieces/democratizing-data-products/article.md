# Democratize data product creation through domain teams

*A strategy for enterprise teams to federated data product creation without giving up standards, support, or control.*

## Context

Democratizing data product creation is a collaborative effort. It needs buy-in from leadership, from the domains, and from the teams that govern, design, and run the platform. The aim is practical. The organization needs trusted data products, and the teams that know the data should be able to build and support them, without giving up standards, support, or control.

The Enterprise data office was the right start. Early on, the skills were rare. Parallel-processing frameworks and the data lakes built on them needed data engineers, platform engineers, data product managers, data architects, and data analysts. Those people were hard to hire and slow to train. The Enterprise data office pooled that talent and got the first analytics and ML solutions out.

The limit later was capacity and domain knowledge. The tools got better, and building a pipeline needed a rare skill set less and less. Demand did not slow down. The Enterprise data office grows only as fast as it can hire. Business teams understand their data best. The org cannot hold the detail of every line.

Banks have described the same limit, and the same remedy. JPMorgan Chase wrote of "defining data products, which are curated by people who understand the data and its management requirements, permissible uses, and limitations." CIBC wrote that the aim is to "move the responsibility for the data to the people who are closest to the business function and understand the data and related business logic." ANZ's Institutional Division wrote that domain teams can "respond more quickly to business needs, creating and iterating on data products without relying on a centralized bottleneck."

The pictures use one of those cases: CIBC's Retail and Commercial Banking lines, with mortgages and lines of credit beside them.

![Before. Retail Banking, Commercial Banking, mortgages, and lines of credit all wait on the Enterprise data office.](images/02-before-cibc.png)

![After. The same lines keep their own products on a shared path the Enterprise data office maintains.](images/02-after-cibc.png)

In 2019, Zhamak Dehghani argued that a monolithic data lake owned by one specialized team does not scale with the number of sources and consumers. Her answer, data mesh, moved ownership to the domains and put a self-serve platform underneath them.

The same point holds in operating language. A data monolith leaves the org waiting on one office. That office becomes a bottleneck, and it is often short of the business knowledge, the data content, and the knowledge of who uses the data. The remedy is domain ownership, data treated as a product, self-service access, and federated governance. Sponsorship from the top comes before the platform.

## How this came to exist

The response was a platform, and a path, rather than a larger queue. The Enterprise data office stopped being the only builder. It started vending a workspace a line could request and use, and it kept a paved path for the work that followed.

A paved path settles the questions that have one right answer, so teams spend their time on the ones that do not. A team may still work off the path. The path is the supported way, and it is faster because those choices are already made.

ANZ put the ownership point plainly: "Domain ownership recognizes that the teams generating the data have the deepest understanding of it and are therefore best suited to manage, govern, and share it effectively."

The bargain is decentralized engineering, with governance and the platform held for the whole org. Governance works hub-and-spoke. The Enterprise data office sets the controls. The platform enforces them. The domains own the products.

That path did not arrive as a tool purchase. It came from a sequence of shared work: leadership and sponsorship, workstreams, curriculum and certification, vending, and a standing collaboration on standards and ownership. The first line through that sequence was a pilot. Later lines joined a path that already had an owner, a workspace, and a certified creator.

Enterprise engineers did the enabling work. They built the path, sat with the line, and transitioned ownership once the domain could build and support the product. The office did not keep the product after the line could carry it.

## Aligning leadership and sponsorship

We did not start with technology. We started with sponsorship.

A change that crosses the org needs the right tone from the top. Stewardship of the work belongs with the business, supported by executive sponsors. Success hinges on leadership buy-in: the decisions, the momentum, and the resources.

Leadership committees gave the work a mandate and kept it connected to the business. Business owners and data owners gave each domain one accountable leader. Data governance worked as the liaison. With leadership and the sponsors, governance brought people into the vision and into ownership: who owns the product, who keeps the definitions, and who answers when the product is used.

Each business domain is responsible for hosting, preparing, and serving its data to its own domain and to a larger audience.

Architecture sat in that conversation from the start. A domain cannot own a product the platform cannot run, and a platform cannot serve a domain whose owner is unnamed.

## Workstreams to align the rollout

An operating-model workstream lined up groups that had never had to agree on how data work gets done. Other workstreams took the rollout itself: who goes first, what a line must have before it builds, and how a later line joins without starting over.

The model that came out of it has four roles: consumers, owners, creators, and platform providers. They pass work around a loop. A consumer looks for a trusted product in the marketplace and requests access when it is there. If it is not, the consumer submits an intake request, and the owner of that domain decides whether the gap is worth filling. A creator builds the product to shared standards and publishes it. The platform provider supplies the tools, policy, and support that make every step possible.

![The operating model is a loop of four roles: consumers, owners, creators, and platform providers.](images/03-operating-model-loop.png)

Two creator roles carry the build. A Data Product Creator is accountable for the data products a business domain needs. Most do this part time, from business-aligned IT. An Enterprise Data Product Creator is a full-time specialist for complex or cross-domain work. Simple, local work stays in the domain. Complex or cross-cutting work goes to the specialist. Owners drive demand. Creators manage supply. A data steward keeps the definitions.

The product test is the customer. A domain manages its data as a product and treats the rest of the org as the customer. A product that only its own line can read has not met that test.

## Curriculum and certification

A platform nobody knows how to use is only a cost. A separate workstream built a curriculum.

It covers the life of a data product in four phases: define and plan, implement, deploy, and operate. For each phase, it names one paved path of technologies. The curriculum was written when coding assistants were already in use, so the lessons assume that help.

Literacy is part of the build. Executive and business users need a basic level of data literacy, and the teams that manage a domain need training that continues after the first class. Enablement is the other half: the change is cultural as well as technical.

Certification is the proof. A person who passes can build on the path and support what they publish. The later cohorts, and the scale they produced, come after the path itself was in place.

## Vending a workspace and paving the path

Architecture and the platform team collaborate on the platform product picks. They choose the workspace, the orchestration, and the support tools a line will actually receive. A pick that architecture cannot defend, or that the platform cannot operate, does not go on the path.

The platform side of that bargain is a self-serve abstraction. It removes the complexity and friction of provisioning and managing the lifecycle of data products, so a domain can own the product without first becoming an infrastructure team.

A creator then meets the path in order.

1. **Workspaces.** One request vends an engineering workspace or an analytical workspace, with the access a team needs to start. A Databricks workspace is the engineering form of that lake in the box.
2. **Orchestration.** Airflow on Astro schedules the work. Plugins handle dependencies across deployments, so one team's pipeline can wait for another's without a manual hand-off.
3. **A data factory.** One route onboards and standardizes datasets of several flavors, so the first step looks the same for every team.
4. **Support from day one.** Standard operating procedures, monitoring dashboards, and alerting, built for demanding service levels. A product that cannot be supported is not finished.

![A lake in the box, then orchestration, the data factory, the standard layer, curation frameworks, and support.](images/04-paved-path.png)

Architecture and the advanced data engineering team build the reusable frameworks behind that path. They containerize the components, so a run is deterministic: the same inputs, the same container, and the same result. A line does not rebuild the engine for each product.

DataOps is the operating habit behind that path: practices that keep data operations efficient, automate the path from source to product, and leave reuse independent of a manual hand-off. A supported product must also answer whether the data is fresh, fit for purpose, and unbroken. Those questions are observability. A dashboard and an alert are how the line answers them.

## Standards, catalogs, and ownership

The standards are a continuous collaboration. Governance, architecture, the platform, and the domains keep defining how a product is built.

The standard layer covers integrating, ingestion, and standardisation. It removes redundant pipelines and redundant process. It is wrapped in guidelines, governance, and guardrails. Guidelines say what good looks like. Governance says who decides. Guardrails stop the mistakes a guideline only warns about.

The curation layer is the rest. dbt frameworks build bitemporal views, which track change along more than one time dimension. One clock records when something happened. The other records when it was stored. Regulators and auditors ask both questions, and a bitemporal record answers both without a rebuild. Curation also names the definitive source, so two lines do not publish two versions of the same fact.

Data governance works with architecture on the catalog definition. A source catalog describes data as the source system records it. A domain catalog holds the data products a domain owns and shares. A team owns its product. Another team finds that product, reads the data contract, and uses it. Definitions, quality rules, and the contract travel with the product.

A domain does not build in the open. It takes source data from the source catalog, and it takes products that other domains have already published. It builds the new data product in its application catalog. That catalog is local. Other teams do not use it. When the product is ready, the domain promotes it to the domain catalog, and only then can another team use it. The research catalog is local too. It is for prototyping, every entry comes with an expiry date, and it is not shared.

![The local bench holds the application catalog and the research catalog. The finished product is promoted to the domain catalog on the shared shelf.](images/catalogs.png)

Teams must always consume from a source catalog or a domain catalog. The application catalog and the research catalog are for local use. They are not a production source, and they are not shared with other teams. Interoperability is the point of that rule: a consumer uses a published product, not a private extract and not a prototype that was never meant to last. The product has to be trustworthy, or the marketplace only lists a doubt.

The marketplace is the outcome a consumer meets. It is how a product becomes discoverable, and it is the counter for data products, read in business context. It holds technical, business, and operational metadata, enough to answer the questions a consumer asks before taking the product. From that counter a consumer can discover a product, request access, monitor the end-to-end health and quality of the data product, and submit an intake request when the product is not there yet. The intake request is the entry point back to the owner.

![Consumers use the marketplace to discover a product, request access, monitor its health and quality, and submit an intake request.](images/marketplace-counter.png)

Ownership stays with the line that knows the data. The Enterprise data office keeps the path, the standards, and the liaison work that brings sponsors along. A product without an owner is not ready to share.

## Ten cohorts, and hundreds of creators

The scale came from teaching, repeated. A pilot cohort came first. Then the program ran through ten cohorts. Each cohort had one week of personal training and a capstone. Hundreds of associates graduated as data product creators.

![From curriculum and cohort to certification and a team that can build on the path.](images/05-curriculum-to-certification.png)

Capacity no longer depends only on how fast the Enterprise data office hires. It grows with every certified creator. Domain knowledge stays with the line that has it. The Enterprise data office still runs the platform, keeps the standards honest, and teaches.

A pilot is how that sequence starts. One use case shows the path, then the path widens. A product earns its keep when another team can reuse it. Each reuse turns the flywheel: the next use case costs less, and the value arrives sooner, because the product and the people who can run it are already there.

## A data product life cycle, with AI skills

The same path is now moving into a Data Product Life Cycle, or DPLC. The four phases stay: define and plan, implement, deploy, and operate. A suite of AI skills sits on that life cycle, so the work can run as an agentic process. An associate still owns the product. The skills help define the product, build it on the paved path, deploy it, and operate it, inside the same standards, catalogs, and guardrails.

Generative AI belongs on the steps that repeat: requirements, relationships, transformation, and quality checks. The skill does not become the owner. The line still answers for the product.

DPLC and the marketplace are the outcomes. DPLC is the streamlined process for building and running the product. The marketplace is the place to consume that product in business context: discover it, request access, watch its health and quality, and submit an intake request. The organization gets trusted data products, built by the teams that know the domain, on a path the Enterprise data office can support, and with skills that can carry more of the life cycle without taking ownership away from the line.

## Sources

Zhamak Dehghani, [How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh](https://martinfowler.com/articles/data-monolith-to-mesh.html), 20 May 2019.

JPMorgan Chase, [How JPMorgan Chase built a data mesh architecture](https://aws.amazon.com/blogs/big-data/how-jpmorgan-chase-built-a-data-mesh-architecture-to-drive-significant-value-to-enhance-their-enterprise-data-platform/), AWS Big Data Blog, 5 May 2021.

CIBC, [Evolving Data Strategy at Major Canadian Bank](https://dzone.com/articles/evolving-data-strategy-at-a-major-canadian-bank), DZone, 28 July 2023.

ANZ Institutional Division, [How ANZ Institutional Division built a federated data platform](https://aws.amazon.com/blogs/big-data/how-anz-institutional-division-built-a-federated-data-platform-to-enable-their-domain-teams-to-build-data-products-to-support-business-outcomes/), AWS Big Data Blog, 4 December 2024.

Capital One, [Introducing data mesh 2.0: A new era of data governance](https://www.capitalone.com/tech/cloud/data-mesh-for-data-governance/), 25 January 2024.

McKinsey, [Demystifying data mesh](https://www.mckinsey.com/capabilities/quantumblack/our-insights/demystifying-data-mesh), 8 June 2023.

McKinsey, [The missing data link: Five practical lessons to scale your data products](https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/the-missing-data-link-five-practical-lessons-to-scale-your-data-products), 23 April 2025.

Deloitte, [Treating data as a product in the era of GenAI](https://www.deloitte.com/us/en/services/consulting/articles/benefits-of-data-mesh-architecture.html).

PwC Germany, [Data mesh: The next-generation enterprise data platform?](https://www.pwc.de/en/digitale-transformation/data-mesh-the-next-generation-enterprise-data-platform.html), study 2022.

EY, [Why wealth and asset managers are transforming their data approaches](https://www.ey.com/en_gl/insights/financial-services/emeia/why-wealth-and-asset-managers-are-transforming-their-data-approaches), 4 February 2025.

KPMG Belgium, [Will the buzz around data mesh really help solve my data challenges?](https://kpmg.com/be/en/insights/technology/data-insights/will-the-buzz-around-data-mesh-really-help-solve-my-data-challenges.html).
