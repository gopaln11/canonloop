# Federate development so the organization can get the data products it needs

*A strategy for enterprise teams that want to democratize data product creation without giving up standards, support, or control.*

![A single car on a long causeway crossing a calm lake toward the far shore.](/writing/democratizing-data-products/cover.jpg)

An enterprise does not lack data. It lacks enough trusted data products for the decisions, reports, and operations the organization actually runs. For years, one central team turned raw data into those products. The picture is a ferry and a causeway. The ferry is the central team. The causeway is a shared path other teams can use. That picture is only the context. The strategy below uses the technical names.

The constraint is capacity. A central team grows only as fast as it can hire. The need for data products grows with every domain. The teams that know the source data best wait for a team that knows it less well. In 2019, Zhamak Dehghani wrote that a central lake team does not scale when sources and consumers multiply. A federation strategy moves creation to the domains and puts a self-serve platform under them. Democratizing the work means more teams can build. It does not mean every team invents its own platform.

## Decide what stays central and what moves to the domain

Federated development splits the work on purpose. The domain owns the data product: the need, the build, the support, and the publication. The center owns the platform, the standards, and the teaching. If the center keeps every build, the queue remains. If the domain builds with no shared path, the organization gets products it cannot trust or support.

The strategy has four moves, in this order. Assemble leadership and buy in sponsorship. Name the roles. Teach a curriculum before a wide rollout. Pave one reusable path, with catalogs, workspaces, a data factory, and support. A team that skips the first three moves and buys tools will federate the backlog, not the capability.

## Assemble leadership and name the roles

Start with sponsorship, not a tool purchase. Leadership committees give the work a mandate and keep it tied to the business. Each domain names a business owner and a data owner, so one leader is accountable for that domain's data. A data governance role keeps definitions and quality rules day to day. An operating-model workstream brings together groups that have never had to agree on how data work gets done.

Four roles pass the work around. A consumer looks for a trusted data product and, if one exists, uses it without filing a request. If none exists, the owner of that domain decides whether the gap is worth filling. A creator builds the product to the shared standards, supports it, and publishes it. The platform provider supplies the tools, the policy, and the support. Owners drive demand. Creators manage supply. That loop is how the organization gets products without sending every request back to one team.

![Four roles in a line: consumer, owner, creator, and platform provider.](/writing/democratizing-data-products/four-roles.svg)

Name two creator roles, so the federation has a clear split of work. A Data Product Creator is accountable for the data products a business domain needs. Most do this part time, from business-aligned IT. An Enterprise Data Product Creator is a full-time specialist for complex or cross-domain work. Simple, local work stays in the domain. Complex or cross-cutting work goes to the specialist. A data steward keeps the definitions. Domain teams can then build and support their own products. The organization still has one place for the work that crosses domains.

## Teach the path before you widen who can build

A platform nobody knows how to use is only a cost. Write the curriculum before the rollout. Cover the life of a data product in four phases: define and plan, implement, deploy, and operate. For each phase, name one paved path of technologies. Write the lessons for the way teams work now, including coding assistants.

Train in cohorts. Start with a pilot of experienced engineers. Then run larger cohorts. Each cohort needs a readiness check, a hands-on week in a training environment, and a capstone that shows the team can build on the path. Badges add up to a certification. Certify people before you ask a domain to support what it builds. Democratizing creation without that proof moves the queue. It does not remove it.

## Put governance and architecture on the catalogs

Federation fails when a team builds a product no other team can find or trust. Data governance and architecture define the catalogs together. Source-aligned catalogs describe data as the source system records it. Domain-aligned catalogs describe the data products a domain owns and shares. A team owns its product. Another team finds that product, reads the data contract, and uses it. Definitions, quality rules, and the contract travel with the product.

![Two catalogs side by side: a source-aligned catalog and a domain-aligned catalog.](/writing/democratizing-data-products/catalogs.svg)

Guidelines say what good looks like. Governance says who decides. Guardrails stop the mistakes a guideline only warns about. Put those three rules on the path, so a domain does not invent its own controls for each product. Sharing then serves the organization, not only the team that built the product.

## Pave one reusable path

The paved path is the strategy's reusable framework. Platform engineers, data engineers, product managers, governance specialists, and operations teams build it over years of use. It settles the questions that have one right answer. A domain team spends its time on the questions that do not. A team may still build off the path. The path is the supported way, and it is faster because the hard choices are already made.

The platform team and the advanced data engineering team build the platform products and the reusable components. They vend engineering workspaces and analytical workspaces, so a domain can start with the access it needs. They provide the orchestration engines. Airflow on Astro schedules the work, and one pipeline can wait for another team's pipeline without a manual hand-off. They provide monitoring and alerting dashboards, tied to the service level the product promised. A federated product that cannot be supported is not finished.

![Three platform products: workspaces, orchestration, and monitoring with alerting.](/writing/democratizing-data-products/platform.svg)

## Give every domain the same data factory

The data factory is the shared route for onboarding and curating datasets of several flavors. The first step looks the same for every team, whether the source is a file, a database, or a feed the domain already runs. Ingestion, storage, curation, and publishing follow one pattern. That sameness is what lets many domains create products the organization can reuse.

Curation uses dbt frameworks that teams reuse rather than rewrite. Those frameworks build bitemporal views. One clock records when a fact was true. The other records when the firm stored that fact. Audit and regulatory review ask both questions. A bitemporal view answers both without a rebuild. A democratized product still has to stand up to that review.

![The data factory path: onboard, curate with dbt, keep a bitemporal view, and publish.](/writing/democratizing-data-products/data-factory.svg)

## What the organization gets

A certified creator in a domain can request a workspace, take a dataset through the data factory, curate it with the shared dbt framework, publish the product to the domain catalog, and support it with the monitoring the platform already runs. The central team does not disappear. It runs the platform, keeps the standards, and teaches. The organization gets data products from the domains that know the need, on a path the enterprise can support.

Federate one domain first. Give that domain an owner, a certified creator, a workspace, and a catalog entry. Then widen the rollout. The measure is not how many tools were bought. The measure is whether the organization can get a trusted data product without waiting on one build team.

## Source

Zhamak Dehghani, [How to Move Beyond a Monolithic Data Lake to a Distributed Data Mesh](https://martinfowler.com/articles/data-monolith-to-mesh.html), 20 May 2019.
