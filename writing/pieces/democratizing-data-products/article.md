# Domain teams can build their own data products

*How one enterprise set the roles, the catalogs, and a paved path that teams can reuse.*

![A single car on a long causeway crossing a calm lake toward the far shore.](/writing/democratizing-data-products/cover.jpg)

A data lake is useful only after someone turns raw data into a product a team can trust. For years, one central team did that work for everyone else. The picture is a ferry and a causeway. The ferry is the central team. The causeway is a shared path other teams can drive. That picture is only the context. The rest of this article uses the technical names.

The problem is capacity. A central team grows only as fast as it can hire. Demand for data products grows with every domain. The teams that know the source data best wait for a team that knows it less well. In 2019, Zhamak Dehghani wrote that a central lake team does not scale when sources and consumers multiply. Ownership has to move to the domains, with a self-serve platform under them.

## Leadership, sponsorship, and roles

The enterprise did not start with a tool purchase. It started by assembling leadership and buying in sponsorship. Leadership committees gave the work a mandate and kept it tied to the business. Each domain named a business owner and a data owner, so one leader was accountable for that domain's data. A data governance role kept definitions and quality rules day to day. An operating-model workstream brought together groups that had never had to agree on how data work gets done.

Four roles pass the work around. A consumer looks for a trusted data product and, if one exists, uses it without filing a request. If none exists, the owner of that domain decides whether the gap is worth filling. A creator builds the product to the shared standards, supports it, and publishes it. The platform provider supplies the tools, the policy, and the support that make each step possible. Owners drive demand. Creators manage supply.

![Four roles in a line: consumer, owner, creator, and platform provider, with the work returning to the next consumer.](/writing/democratizing-data-products/four-roles.svg)

Two creator roles carry the build. A Data Product Creator is accountable for the data products a business domain needs. Most do this part time, from business-aligned IT. An Enterprise Data Product Creator is a full-time specialist in the central data office, for complex or cross-domain work. Simple, local work stays in the domain. Complex or cross-cutting work goes to the specialist. A data steward sits with them and keeps the definitions.

The sources for this article do not name the business domains. They describe domain teams that can build and support their own data products once the roles, the curriculum, and the platform are in place. No domain name is added here.

## A curriculum before a wider rollout

A platform nobody knows how to use is only a cost. A separate workstream wrote the curriculum. It covers the life of a data product in four phases: define and plan, implement, deploy, and operate. Each phase names one paved path of technologies for the work at hand. The curriculum was written when coding assistants were already in use, so the lessons assume that help.

Training runs in cohorts. A pilot of experienced engineers came first. Larger cohorts followed. Each cohort gets a readiness check, a hands-on week in a training environment, and a capstone that shows the team can build on the path. Badges add up to a certification. People who pass are certified to build and support data products.

## Governance and architecture define the catalogs

Data governance and architecture work together on the catalogs. They define source-aligned catalogs, which describe data as the source system records it, and domain-aligned catalogs, which describe the data products a domain owns and shares. A team owns its product. Another team finds that product in the catalog, reads the data contract, and uses it. Definitions, quality rules, and the contract travel with the product, so sharing does not depend on a private hand-off.

![Two catalogs side by side: a source-aligned catalog and a domain-aligned catalog.](/writing/democratizing-data-products/catalogs.svg)

Guidelines say what good looks like. Governance says who decides. Guardrails stop the mistakes that a guideline only warns about. Those three rules sit on the path, so a domain team does not invent its own controls for each product.

## The paved path is a reusable framework

The paved path is not a slide. It is a reusable framework, built by platform engineers, data engineers, product managers, governance specialists, and operations teams over years of use. It settles the questions that have one right answer, so a domain team spends its time on the questions that do not. A team may still build off the path. The path is the supported way, and it is faster because the hard choices are already made.

The platform team and the advanced data engineering team build the platform products and the reusable components. They vend engineering workspaces and analytical workspaces. A team requests a workspace and starts with the access it needs. They provide the orchestration engines. Airflow on Astro schedules the work, and a pipeline can wait for another team's pipeline without a manual hand-off. They provide monitoring and alerting dashboards, tied to the service level the product promised. A product that cannot be supported is not finished.

![Three platform products: workspaces, orchestration, and monitoring with alerting.](/writing/democratizing-data-products/platform.svg)

## The data factory, dbt, and bitemporal views

The data factory is the shared route for onboarding and curating datasets of several flavors. The first step looks the same for every team, whether the source is a file, a database, or a feed the domain already runs. Ingestion, storage, curation, and publishing follow one pattern.

Curation uses dbt frameworks that teams reuse rather than rewrite. Those frameworks build bitemporal views. One clock records when a fact was true. The other records when the firm stored that fact. Audit and regulatory review ask both questions. A bitemporal view answers both without a rebuild.

![The data factory path: onboard, curate with dbt, keep a bitemporal view, and publish.](/writing/democratizing-data-products/data-factory.svg)

## What changes for a domain

A certified creator in a domain can request a workspace, take a dataset through the data factory, curate it with the shared dbt framework, publish the product to the domain catalog, and support it with the monitoring the platform already runs. The central team has not gone away. It runs the platform, keeps the standards, and teaches. Domain teams are no longer waiting on one build queue. They build what they need and support what they build.

## Source

Zhamak Dehghani, [How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh](https://martinfowler.com/articles/data-monolith-to-mesh.html), 20 May 2019.
