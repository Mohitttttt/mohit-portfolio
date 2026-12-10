import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

const repositoryUrl =
  "https://github.com/Mohitttttt/distributed-commerce-platform";

export const metadata: Metadata = {
  title: "Distributed Commerce & Order Management Platform",
  description:
    "Case study of a Java 21 / Spring Boot microservices platform, delivered in eleven reviewed phases: generation-fenced order sagas, payment reconciliation, transactional outbox and RabbitMQ 4.4.1 quorum queues, OpenTelemetry tracing, failure-injection E2E tests, a GitHub Actions pipeline and Helm charts on Kubernetes, inside a 4 GB Docker memory budget.",
  alternates: {
    canonical: "/projects/distributed-commerce-platform",
  },
};

const highlights = [
  { value: "11 / 11", label: "Delivery phases complete, each reviewed before the next" },
  { value: "3.8 M", label: "Reconciliation decision cases checked exhaustively" },
  { value: "45 spans", label: "One order traced from the gateway through RabbitMQ to inventory and payment" },
  { value: "20 / 80", label: "Concurrent orders reserved against 20 units: none oversold" },
];

const services = [
  { name: "API Gateway", detail: "JWT validation · rate limiting · routing" },
  { name: "Identity", detail: "Users · service clients · JWKS" },
  { name: "Catalog", detail: "Products · cache · product events" },
  { name: "Inventory", detail: "Stock · reservations with leases" },
  { name: "Order", detail: "Saga orchestrator · handoff · reconciliation" },
  { name: "Payment", detail: "Authorize · capture · void · refund · fencing" },
  { name: "Notification", detail: "One per event · retry · DLQ · Mailpit" },
];

const principles = [
  {
    number: "01",
    status: "Implemented",
    title: "Orchestrated Sagas, Not 2PC",
    description:
      "The order service orchestrates placement, cancellation and refund. Every command carries a monotonic per-order saga generation; Inventory and Payment fence each new generation before any business command, so a stale command changes nothing. A cancellation racing a payment hands off in one locked transaction: 30 orders, each raced by three triggers, produced exactly one cancellation each.",
  },
  {
    number: "02",
    status: "Implemented",
    title: "Transactional Outbox",
    description:
      "State changes and outgoing messages commit in one local transaction. A shared relay publishes with publisher confirms and treats any nack, return or timeout as not published, to be retried. Consumers deduplicate in the same transaction as their effect.",
  },
  {
    number: "03",
    status: "Implemented",
    title: "Database per Service",
    description:
      "One PostgreSQL instance hosts six databases, each owned by its own login role; PUBLIC connect is revoked. Ownership boundaries for a fraction of the memory of six instances.",
  },
  {
    number: "04",
    status: "Verified",
    title: "Broker-Managed Retry",
    description:
      "Consumers only settle messages. The broker owns delayed redelivery, the delivery limit and dead-lettering, so no application needs write access to retry or parking infrastructure.",
  },
  {
    number: "05",
    status: "Implemented",
    title: "Reconciliation, Never Guessing",
    description:
      "When a reply is lost, the order service asks both participants for their receipts and accepts an outcome only from an exact match. Every cell of the decision matrices is a pure function, checked against over 3.8 million enumerated cases. Operator actions are idempotent and commit atomically with their audit record.",
  },
  {
    number: "06",
    status: "Implemented",
    title: "One Notification per Event",
    description:
      "Notification consumes order outcomes, registrations and reconciliation cases. A redelivered event is skipped, a sent email is never sent again, transient SMTP failures are retried by the broker, and an event that keeps failing is parked in a dead-letter queue after five deliveries.",
  },
  {
    number: "07",
    status: "Verified",
    title: "One Trace Across the Broker",
    description:
      "No agent: the outbox stores the request's trace context with the row, the relay publishes under a producer span that stays open until the broker confirms, and consumers continue the trace. One order produced a single 45-span trace in Jaeger. Five Grafana dashboards and 14 Prometheus alert rules are provisioned as code and unit-tested with promtool.",
  },
  {
    number: "08",
    status: "Verified",
    title: "Failure Tested End to End",
    description:
      "A black-box suite drives the running platform through the gateway and hard-kills services mid-saga. The orchestrator killed mid-order resumes and confirms after restart. With payment down, the order stays pending under a reconciliation case instead of guessing, then cancels cleanly once payment returns. A DLQ replay tool and seven runbooks cover operations.",
  },
  {
    number: "09",
    status: "Implemented",
    title: "Shipped Like Production",
    description:
      "GitHub Actions runs every test with coverage, builds seven non-root, read-only images and scans each with Trivy, then runs the end-to-end suite on Compose and installs all seven services on an ephemeral Kubernetes cluster. Helm charts add default-deny network policies, generated secrets that survive upgrades and broker provisioning from the same files Compose uses.",
  },
];

const retrySteps = [
  { label: "Delivery 1", detail: "consumer rejects (transient)" },
  { label: "+ 2 s", detail: "delivery 2" },
  { label: "+ 4 s", detail: "delivery 3" },
  { label: "+ 6 s", detail: "delivery 4" },
  { label: "+ 8 s", detail: "delivery 5" },
  { label: "DLQ", detail: "reason delivery_limit" },
];

const gates = [
  {
    id: "G1",
    title: "Delivery limit",
    expected: "delivery-limit 4 dead-letters after exactly 5 deliveries",
    observed:
      "Exactly 5 deliveries with linear 2 / 4 / 6 / 8 s delays, then dead-lettered with reason delivery_limit.",
    deviation: false,
  },
  {
    id: "G2",
    title: "Back-pressure",
    expected: "A full queue nacks further publishes (count and byte limits)",
    observed:
      "Both limits nack. The count limit is approximate: exactly one message beyond max-length is accepted first. The test pins that overshoot.",
    deviation: true,
  },
  {
    id: "G3",
    title: "At-least-once dead-lettering",
    expected: "Dead letters are retained while the DLQ is full or unroutable",
    observed:
      "Held in the source queue (messages_dlx = 1) and not redelivered during the outage, then released with its original message id 156–169 s after recovery in probes. The dead-letter worker retries on a ≈180 s cycle; this is an observation, not a guaranteed bound.",
    deviation: true,
  },
  {
    id: "G4",
    title: "Version & feature flags",
    expected: "RabbitMQ 4.4.x with the stream_queue feature flag enabled",
    observed: "Confirmed on the pinned RabbitMQ 4.4.1 image.",
    deviation: false,
  },
  {
    id: "G5",
    title: "Effective policy",
    expected: "Each queue runs exactly its committed policy, one Raft member",
    observed: "All ten quorum queues matched their committed policies.",
    deviation: false,
  },
  {
    id: "G6",
    title: "Configuration & message size",
    expected: "Memory keys accepted; oversize publishes refused",
    observed:
      "Broker boots with the WAL and message-size caps; a 128 KiB + 1 byte publish is refused with PRECONDITION_FAILED and never queued.",
    deviation: false,
  },
  {
    id: "G7",
    title: "Memory fit",
    expected: "Broker stays below its 320 MiB watermark inside a 512 MiB limit",
    observed:
      "Peak 176.1 MiB (34 % of the limit), median 107 MiB, across the full test run.",
    deviation: false,
  },
];

const memoryBudget = [
  { name: "PostgreSQL 18.7", limit: 384, measured: 94, kind: "Peak under test load", note: "inventory concurrency suite" },
  { name: "RabbitMQ 4.4.1", limit: 512, measured: 226, kind: "Peak under test load", note: "notification retry and DLQ suite" },
  { name: "Valkey 9.2.1", limit: 64, measured: 4, kind: "Idle reading", note: "Compose stack" },
];

const findings = [
  {
    title: "A password character that stops the broker",
    description:
      "The admin password is interpolated into rabbitmq.conf. A non-ASCII character (€) made RabbitMQ 4.4 refuse to boot with a configuration datatype error. Broker passwords are now printable ASCII and validated by the provisioning script.",
  },
  {
    title: "A health check that crashed the broker",
    description:
      "A CLI call run as root before boot creates the Erlang cookie root-owned, and the broker then crashes with eacces. Reproduced in isolation; health checks and provisioning now run the CLI as the rabbitmq user.",
  },
  {
    title: "Tests that measured the wrong thing",
    description:
      "The first test broker ran without a memory limit, so a memory reading would have proved nothing. The test container now runs under the same 512 MiB limit as Compose, and a unit test keeps the two equal.",
  },
  {
    title: "Documented behaviour, not assumed behaviour",
    description:
      "When observed behaviour differed from the specification, the assertion was never silently loosened. Each deviation was recorded, reviewed, and the specification updated to the measured behaviour.",
  },
  {
    title: "A refund that outlived its saga",
    description:
      "Review found that a pending refund could still settle after a newer saga had fenced the order. Payment now holds such a refund, and the successor saga's refund command adopts it, so money moves once and only under the current owner. Both lock orders are tested.",
  },
  {
    title: "A test that expected the wrong failure",
    description:
      "The first end-to-end outage test expected an order to cancel while the payment service was down. The platform instead kept it pending: payment had never acknowledged its fence, so its state was unknown and nothing could safely be decided. The test was wrong, not the system; it now asserts that behaviour, and the recovery once payment returns.",
  },
  {
    title: "A deploy that waited for itself",
    description:
      "Broker users were first created by a Helm post-install hook. With --wait, Helm waited for services that needed those users before it would run the hook that created them. Provisioning is now an ordinary Job named per release revision, re-run on every upgrade.",
  },
  {
    title: "A clean base image that was not",
    description:
      "The newest pinned Java base image still carried three high-severity glibc CVEs that Ubuntu had already fixed. The scan gate caught them; images now apply OS security updates at build time while the JRE stays pinned by digest, and every one of the seven images is scanned.",
  },
  {
    title: "A test JVM that exhausted the laptop",
    description:
      "An unbounded test fork defaulted to a quarter of host RAM and ran the 8 GB laptop out of native memory. Every forked test JVM is now capped at 640 MiB and Maven at 384 MiB, and suites run one module at a time with containers torn down in between.",
  },
];

const security = [
  "One RabbitMQ identity per service, with no tags and no shared credentials",
  "Anchored-regex permissions; no application holds a wildcard grant",
  "Explicit topic permissions on every exchange for every service",
  "Only the order service may send saga commands",
  "Notification may publish nothing; identity only its registration event",
  "Passwords reach rabbitmqctl on standard input only, never as arguments",
  "Provisioning reads every grant back and fails on any drift from the approved matrix",
];

const completed = [
  "Maven multi-module foundation and pinned dependency versions",
  "Docker Compose infrastructure within a measured memory budget",
  "RabbitMQ topology, policies and least-privilege access control",
  "Idempotent broker provisioning with read-back verification",
  "Seven broker behaviour gates verified on RabbitMQ 4.4.1",
  "Architecture decision records and documentation",
  "Identity service and API gateway: JWT, JWKS, RBAC, rate limiting, service-to-service tokens",
  "Catalog service with Valkey caching and a transactional outbox relay",
  "Inventory service: reservation leases, generation fencing, receipts, no-oversell under concurrency",
  "Shared idempotent message consumer with broker-managed retry",
  "Order saga orchestrator: fencing, handoff, compensation, deadlines",
  "Payment service with receipt-based reconciliation and operator actions",
  "Notification service: once per event, broker retry, DLQ, Mailpit",
  "Observability: one trace across HTTP and RabbitMQ, dashboards and alerts as code",
  "Resilience: E2E suite with mid-saga kills, DLQ replay, seven runbooks",
  "CI/CD: tests with coverage, Trivy-scanned non-root images, E2E on Compose",
  "Kubernetes: Helm charts, network policies, generated secrets, kind smoke test",
];

const nextSteps = [
  "Publish images to a registry, once its cost is reviewed",
  "Three-node RabbitMQ and managed PostgreSQL on a real cluster",
  "Sustained load testing beyond the laptop's memory budget",
];

const techStack = [
  { category: "Language & Framework", technologies: ["Java 21", "Spring Boot 4.2", "Maven"] },
  { category: "Messaging", technologies: ["RabbitMQ 4.4.1", "Quorum Queues", "AMQP 0-9-1"] },
  { category: "Data", technologies: ["PostgreSQL 18.7", "Valkey 9.2.1"] },
  { category: "Testing", technologies: ["JUnit", "Testcontainers", "Awaitility", "AssertJ"] },
  { category: "Observability", technologies: ["OpenTelemetry", "Jaeger", "Prometheus", "Grafana"] },
  { category: "Delivery", technologies: ["GitHub Actions", "Trivy", "Kubernetes", "Helm", "kind"] },
  { category: "Infrastructure", technologies: ["Docker Compose", "WSL2", "Flyway", "Mailpit"] },
];

function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm uppercase tracking-widest text-blue-400">
      {children}
    </p>
  );
}

export default function DistributedCommercePlatformProject() {
  return (
    <main className="min-h-screen bg-[#0B0D12] text-white">
      <div className="mx-auto max-w-6xl px-6 py-12 md:py-20">

        {/* NAVIGATION */}

        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-blue-400"
        >
          ← Back to Projects
        </Link>

        {/* HERO */}

        <section className="mt-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-400" />
            </span>
            Complete · All Eleven Delivery Phases
          </div>

          <p className="mt-8 text-sm font-medium uppercase tracking-[0.25em] text-blue-400">
            Featured Project · 02
          </p>

          <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Distributed Commerce
            <span className="block text-blue-400">
              & Order Management Platform
            </span>
          </h1>

          <p className="mt-8 max-w-3xl text-lg leading-8 text-gray-400">
            A Java 21 and Spring Boot 4.2 microservices platform for placing,
            cancelling and refunding orders, designed around orchestrated
            sagas, a transactional outbox and RabbitMQ quorum queues, engineered to
            run entirely on an 8 GB laptop with Docker capped at 4 GB. All
            seven services are built and integration-tested, traced end to end
            with OpenTelemetry, failure-tested by killing services mid-saga,
            built and scanned in CI, and packaged as Helm charts smoke-tested
            on a local Kubernetes (kind) cluster.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            {[
              "Distributed Systems",
              "Backend Engineering",
              "Event-Driven Architecture",
              "Messaging Reliability",
              "Resource-Constrained Design",
            ].map((item) => (
              <span
                key={item}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300"
              >
                {item}
              </span>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap gap-5">
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              View GitHub Repository ↗
            </a>

            <a
              href={`${repositoryUrl}/blob/main/docs/adr/0003-quorum-queues-and-broker-managed-retry.md`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3 text-sm font-semibold text-gray-300 transition hover:border-blue-400 hover:text-blue-400"
            >
              Messaging Decision Record ↗
            </a>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              >
                <p className="text-3xl font-bold tracking-tight text-blue-400">
                  {item.value}
                </p>
                <p className="mt-3 text-sm leading-6 text-gray-400">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* OVERVIEW */}

        <section className="mt-24 grid gap-12 border-t border-white/10 pt-12 md:grid-cols-[1fr_2fr]">
          <div>
            <SectionLabel>01 / Overview</SectionLabel>
            <h2 className="mt-4 text-3xl font-semibold">The Problem</h2>
          </div>

          <div>
            <p className="text-lg leading-8 text-gray-400">
              An order touches inventory, payment and notification, each
              owned by a different service with its own database. Without
              distributed transactions, a crash, a duplicate message or a
              cancellation racing a payment can oversell stock, confirm an
              order that is being cancelled, or leave captured funds on a
              cancelled order.
            </p>

            <p className="mt-5 text-lg leading-8 text-gray-400">
              The specification is written to rule those outcomes out, and
              each guarantee (saga ownership, idempotent consumers, no
              overselling) is paired with an acceptance test that must pass
              before its phase is complete. All eleven phases are done:
              infrastructure whose memory use is measured rather than assumed,
              broker behaviour verified by integration tests, all seven
              services (including the no-oversell test with 80 concurrent
              orders, cancellation races resolved by a single handoff and
              reconciliation of lost replies), tracing across the broker, an
              end-to-end suite that kills services mid-saga, a CI pipeline and
              Kubernetes deployment.
            </p>
          </div>
        </section>

        {/* ARCHITECTURE */}

        <section className="mt-20 border-t border-white/10 pt-12">
          <SectionLabel>02 / Architecture</SectionLabel>

          <h2 className="mt-4 text-3xl font-semibold">
            Seven services, one orchestrator.
          </h2>

          <p className="mt-5 max-w-3xl leading-8 text-gray-400">
            The infrastructure layer (RabbitMQ, PostgreSQL, Valkey) and all
            seven services are built and verified service by service. Clients
            reach the services through an API gateway; state-changing work
            between services travels over RabbitMQ as commands, replies and
            events, with synchronous REST reserved for authenticated reads.
          </p>

          <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.02] p-6 md:p-10">
            <p className="mb-6 text-center text-xs font-semibold uppercase tracking-widest text-gray-500">
              All seven services built and integration-tested
            </p>
            <div className="mx-auto max-w-md rounded-xl border border-blue-400/30 bg-blue-400/[0.06] px-6 py-4 text-center">
              <p className="font-semibold text-white">API Gateway</p>
              <p className="mt-1 text-xs text-gray-400">
                JWT validation · rate limiting · correlation IDs
              </p>
            </div>

            <div className="mx-auto h-8 w-px bg-blue-400/30" />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(1).map((service) => (
                <div
                  key={service.name}
                  className={`rounded-xl border p-4 ${
                    service.name === "Order"
                      ? "border-blue-400/40 bg-blue-400/[0.07]"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <p className="font-semibold text-white">{service.name}</p>
                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    {service.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mx-auto h-8 w-px bg-blue-400/30" />

            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-orange-400/25 bg-orange-400/[0.05] p-4 md:col-span-1">
                <p className="font-semibold text-orange-200">RabbitMQ 4.4.1</p>
                <p className="mt-1 text-xs leading-5 text-gray-400">
                  4 exchanges · 10 quorum queues · broker-managed retry
                </p>
              </div>
              <div className="rounded-xl border border-sky-400/25 bg-sky-400/[0.05] p-4 md:col-span-1">
                <p className="font-semibold text-sky-200">PostgreSQL 18.7</p>
                <p className="mt-1 text-xs leading-5 text-gray-400">
                  One instance · six databases · one owner role each
                </p>
              </div>
              <div className="rounded-xl border border-rose-400/25 bg-rose-400/[0.05] p-4 md:col-span-1">
                <p className="font-semibold text-rose-200">Valkey 9.2.1</p>
                <p className="mt-1 text-xs leading-5 text-gray-400">
                  Caching · rate limiting
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {principles.map((item) => (
              <article
                key={item.number}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-blue-400/40"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm font-semibold text-blue-400">
                    {item.number}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      item.status === "Designed"
                        ? "border-white/15 bg-white/5 text-gray-400"
                        : "border-green-500/20 bg-green-500/10 text-green-400"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-gray-400">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* MESSAGING */}

        <section className="mt-20 border-t border-white/10 pt-12">
          <SectionLabel>03 / Messaging Reliability</SectionLabel>

          <h2 className="mt-4 text-3xl font-semibold">
            Retries the broker owns.
          </h2>

          <p className="mt-5 max-w-3xl leading-8 text-gray-400">
            Every queue is a durable quorum queue configured by
            administrator-only policies. A consumer either acknowledges a
            message or rejects it. A transient failure is redelivered with a
            linear, capped delay; a permanent failure is dead-lettered at
            once. Dead-lettering is configured as at-least-once. In the
            full-DLQ and unroutable-DLQ tests, a rejected message stayed in its
            source queue until the dead-letter queue could accept it.
          </p>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.02] p-6 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
              Transient failure, delivery-limit 4
            </p>

            <ol className="mt-6 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {retrySteps.map((step, index) => (
                <li
                  key={step.label}
                  className={`rounded-xl border p-4 ${
                    index === retrySteps.length - 1
                      ? "border-yellow-500/30 bg-yellow-500/[0.06]"
                      : "border-blue-400/20 bg-blue-400/[0.04]"
                  }`}
                >
                  <p
                    className={`text-lg font-bold ${
                      index === retrySteps.length - 1
                        ? "text-yellow-300"
                        : "text-blue-300"
                    }`}
                  >
                    {step.label}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>

            <p className="mt-6 text-sm leading-7 text-gray-500">
              Retry delay = min(2 s × delivery count, 8 s), about 20 seconds
              from first failure to parking, as measured in gate G1. Longer
              outages are left to saga-level recovery: deadlines, re-issued
              commands and reconciliation in the order service.
            </p>
          </div>
        </section>

        {/* VERIFICATION GATES */}

        <section className="mt-20 border-t border-white/10 pt-12">
          <SectionLabel>04 / Verification</SectionLabel>

          <h2 className="mt-4 text-3xl font-semibold">
            Seven gates, measured on the real broker.
          </h2>

          <p className="mt-5 max-w-3xl leading-8 text-gray-400">
            The retry design depends on broker behaviour the RabbitMQ
            documentation does not fully pin down. Before any service relies
            on it, each behaviour was turned into an integration test and run
            against the pinned RabbitMQ 4.4.1 image with Testcontainers.
          </p>

          <div className="mt-10 overflow-hidden rounded-2xl border border-white/10">
            {gates.map((gate, index) => (
              <div
                key={gate.id}
                className={`grid gap-4 p-6 md:grid-cols-[auto_1fr_1.4fr] md:items-start ${
                  index !== 0 ? "border-t border-white/10" : ""
                } ${index % 2 === 0 ? "bg-white/[0.02]" : ""}`}
              >
                <div className="flex items-center gap-3 md:w-40">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-400/30 bg-blue-400/5 text-sm font-semibold text-blue-400">
                    {gate.id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      gate.deviation
                        ? "border-yellow-500/25 bg-yellow-500/10 text-yellow-300"
                        : "border-green-500/20 bg-green-500/10 text-green-400"
                    }`}
                  >
                    {gate.deviation ? "Passed · noted" : "Passed"}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-white">{gate.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-gray-500">
                    {gate.expected}
                  </p>
                </div>

                <p className="text-sm leading-6 text-gray-400">
                  {gate.observed}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl border border-yellow-500/20 bg-yellow-500/[0.04] p-6">
            <h3 className="font-semibold text-yellow-300">
              Recorded deviations
            </h3>
            <p className="mt-3 text-sm leading-7 text-gray-400">
              Two gates passed with behaviour that differed from the original
              assumption: a one-message overshoot of the queue limit, and a
              dead-letter release delay of 156–169 s after recovery. In the
              tested conditions neither dropped a message: an overflow publish
              is refused back to the publisher, and the dead letter stayed in
              its source queue until it could be delivered. Both were documented
              in the specification and covered by tests, so a change in the
              overshoot or a dead letter that is not retained fails the build.
            </p>
          </div>
        </section>

        {/* MEMORY BUDGET */}

        <section className="mt-20 grid gap-12 border-t border-white/10 pt-12 md:grid-cols-[1fr_2fr]">
          <div>
            <SectionLabel>05 / Resource Budget</SectionLabel>
            <h2 className="mt-4 text-3xl font-semibold">
              Built for an 8 GB laptop.
            </h2>
            <p className="mt-5 leading-8 text-gray-400">
              Docker runs in a WSL2 VM capped at 4 GB. Every container has a
              hard memory limit, and each limit is checked against real
              measurements.
            </p>
          </div>

          <div>
            <div className="space-y-6">
              {memoryBudget.map((item) => (
                <div key={item.name}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="font-semibold text-white">{item.name}</h3>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          item.kind.startsWith("Peak")
                            ? "border-blue-400/30 bg-blue-400/10 text-blue-300"
                            : "border-white/15 bg-white/5 text-gray-400"
                        }`}
                      >
                        {item.kind}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">
                      <span className="font-semibold text-blue-300">
                        {item.measured} MiB
                      </span>{" "}
                      of {item.limit} MiB · {item.note}
                    </p>
                  </div>
                  <div
                    className="mt-3 h-3 overflow-hidden rounded-full bg-white/[0.06]"
                    role="img"
                    aria-label={`${item.name}, ${item.kind.toLowerCase()}: ${item.measured} of ${item.limit} MiB`}
                  >
                    <div
                      className="h-full rounded-full bg-blue-500"
                      style={{ width: `${(item.measured / item.limit) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-2xl font-bold text-blue-400">960 MiB</p>
                <p className="mt-2 text-xs leading-5 text-gray-400">
                  Infrastructure limits combined
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-2xl font-bold text-blue-400">320 MiB</p>
                <p className="mt-2 text-xs leading-5 text-gray-400">
                  RabbitMQ watermark, never approached
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <p className="text-2xl font-bold text-blue-400">32 MB</p>
                <p className="mt-2 text-xs leading-5 text-gray-400">
                  Raft write-ahead log cap
                </p>
              </div>
            </div>

            <p className="mt-6 text-sm leading-7 text-gray-500">
              Peaks were sampled with docker stats every few seconds through
              the integration run of every phase, with the test containers under the
              same limits as Compose. The highest readings came from the
              Inventory concurrency suite (PostgreSQL) and the notification
              retry suite (RabbitMQ). The Valkey figure is an idle reading. Test
              JVMs are capped at 640 MiB and Maven at 384 MiB.
            </p>
          </div>
        </section>

        {/* SECURITY */}

        <section className="mt-20 grid gap-12 border-t border-white/10 pt-12 md:grid-cols-[1fr_2fr]">
          <div>
            <SectionLabel>06 / Broker Security</SectionLabel>
            <h2 className="mt-4 text-3xl font-semibold">
              Least privilege, verified.
            </h2>
          </div>

          <div>
            <p className="leading-8 text-gray-400">
              The broker permission matrix is a reviewed artefact. A
              258-case authorization test suite exercises each service identity
              against the exchanges and queues it may and may not use, and provisioning refuses to
              finish if the live broker differs from the matrix.
            </p>

            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {security.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4 text-sm leading-6 text-gray-400"
                >
                  <span className="mt-0.5 text-blue-400">↗</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FINDINGS */}

        <section className="mt-20 border-t border-white/10 pt-12">
          <SectionLabel>07 / Engineering Findings</SectionLabel>

          <h2 className="mt-4 text-3xl font-semibold">
            What the real broker taught us.
          </h2>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {findings.map((finding) => (
              <article
                key={finding.title}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
              >
                <h3 className="text-lg font-semibold">{finding.title}</h3>
                <p className="mt-3 text-sm leading-7 text-gray-400">
                  {finding.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* TECHNOLOGY */}

        <section className="mt-20 grid gap-12 border-t border-white/10 pt-12 md:grid-cols-[1fr_2fr]">
          <div>
            <SectionLabel>08 / Technology</SectionLabel>
            <h2 className="mt-4 text-3xl font-semibold">Technology Stack</h2>
          </div>

          <div className="space-y-6">
            {techStack.map((group) => (
              <div key={group.category}>
                <h3 className="mb-3 text-sm font-semibold text-gray-300">
                  {group.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {group.technologies.map((technology) => (
                    <span
                      key={technology}
                      className="rounded-lg border border-blue-400/20 bg-blue-400/5 px-4 py-2 text-sm text-blue-200"
                    >
                      {technology}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* STATUS */}

        <section className="mt-20 rounded-3xl border border-white/10 bg-white/[0.025] p-8 md:p-12">
          <SectionLabel>09 / Current Status</SectionLabel>

          <h2 className="mt-4 text-3xl font-semibold">
            Delivered, and verified.
          </h2>

          <p className="mt-5 max-w-3xl leading-8 text-gray-400">
            All eleven delivery phases are complete. Each was reviewed and
            tested against real PostgreSQL, Valkey and RabbitMQ before the next
            began. Services are integration-tested against the real broker, and
            the end-to-end suite runs the whole platform through its gateway,
            including services killed mid-saga. What remains are extensions
            that need resources beyond a laptop.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-green-500/20 bg-green-500/[0.04] p-6">
              <h3 className="font-semibold text-green-400">Completed</h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-400">
                {completed.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-blue-500/20 bg-blue-500/[0.04] p-6">
              <h3 className="font-semibold text-blue-300">Possible Extensions</h3>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-gray-400">
                {nextSteps.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SOURCE CODE */}

        <section className="mt-20 rounded-3xl border border-blue-400/20 bg-blue-400/[0.05] p-8 md:p-12">
          <SectionLabel>10 / Explore the Build</SectionLabel>

          <h2 className="mt-4 text-3xl font-semibold">
            Follow the engineering.
          </h2>

          <p className="mt-5 max-w-2xl leading-8 text-gray-400">
            The repository contains the specification, architecture decision
            records, runbooks, Helm charts, the CI pipeline and the tests behind
            every figure on this page. A demo script plays four order outcomes
            through the gateway on a local stack.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href={repositoryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
            >
              Explore GitHub Repository ↗
            </a>

            <Link
              href="/#projects"
              className="rounded-lg border border-white/15 px-6 py-3 text-sm font-semibold text-gray-300 transition hover:border-blue-400 hover:text-blue-400"
            >
              Back to Portfolio
            </Link>
          </div>
        </section>

        {/* FOOTER NAVIGATION */}

        <div className="mt-16 border-t border-white/10 pt-8">
          <Link
            href="/#projects"
            className="text-sm text-blue-400 transition hover:text-blue-300"
          >
            ← Explore more projects
          </Link>
        </div>

      </div>
    </main>
  );
}
