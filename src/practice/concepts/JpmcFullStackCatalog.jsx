import { useEffect, useMemo, useState } from 'react';

const sources = [
  {
    category: 'Java',
    title: 'Java interview questions',
    raw: 'https://raw.githubusercontent.com/Devinterview-io/java-interview-questions/main/README.md',
    source: 'https://github.com/Devinterview-io/java-interview-questions',
  },
  {
    category: 'React',
    title: 'React interview questions',
    raw: 'https://raw.githubusercontent.com/Devinterview-io/react-interview-questions/main/README.md',
    source: 'https://github.com/Devinterview-io/react-interview-questions',
  },
  {
    category: 'AWS',
    title: 'AWS interview questions',
    raw: 'https://raw.githubusercontent.com/Devinterview-io/aws-interview-questions/main/README.md',
    source: 'https://github.com/Devinterview-io/aws-interview-questions',
  },
];

const scenarios = [
  {
    category: 'JPMC Round Scenario',
    title: 'Design a high-volume account transaction API',
    answer:
      'Clarify the account operation, consistency, idempotency, throughput, latency, audit, and regional requirements. Use a REST endpoint, JWT authentication, Spring Security, an idempotency key, a transactional service, database constraints, optimistic locking or a ledger, and an audit event. Publish account events to Kafka, add retries and DLQ handling, and expose metrics and correlation IDs. React should show loading, retryable failures, and account state without trusting client balances.',
    endToEnd: {
      requirements: 'Support transfer, deposit, and withdrawal; return in under 500 ms; handle duplicate retries; preserve balance correctness; retain a durable audit trail.',
      diagram: 'React → API Gateway → JWT/Security → Account Controller → Transaction Service → PostgreSQL\n                                                          ↘ Idempotency Store\n                                                          ↘ Outbox → Kafka → Audit/Notifications',
      sql: `CREATE TABLE accounts (
  account_id BIGINT PRIMARY KEY,
  balance_minor BIGINT NOT NULL CHECK (balance_minor >= 0),
  version BIGINT NOT NULL
);

CREATE TABLE ledger_entries (
  entry_id UUID PRIMARY KEY,
  account_id BIGINT NOT NULL,
  amount_minor BIGINT NOT NULL,
  direction VARCHAR(6) CHECK (direction IN ('DEBIT','CREDIT')),
  idempotency_key VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL
);`,
      spring: `@RestController
@RequestMapping("/api/v1/accounts")
class AccountController {
  private final AccountTransactionService service;

  @PostMapping("/transfers")
  ResponseEntity<TransferResponse> transfer(
      @RequestHeader("Idempotency-Key") String key,
      @Valid @RequestBody TransferRequest request) {
    return ResponseEntity.ok(service.transfer(key, request));
  }
}

@Service
class AccountTransactionService {
  @Transactional
  public TransferResponse transfer(String key, TransferRequest request) {
    if (idempotencyStore.exists(key)) {
      return idempotencyStore.load(key);
    }
    Account from = accountRepository.findByIdForUpdate(request.fromId());
    Account to = accountRepository.findByIdForUpdate(request.toId());
    if (from.balanceMinor() < request.amountMinor()) {
      throw new InsufficientFundsException();
    }
    from.debit(request.amountMinor());
    to.credit(request.amountMinor());
    ledgerRepository.save(LedgerEntry.of(key, request));
    outboxRepository.save(new OutboxEvent("TRANSFER_COMPLETED", request));
    idempotencyStore.save(key, TransferResponse.accepted(key));
    return TransferResponse.accepted(key);
  }
}`,
      react: `async function transfer(request, idempotencyKey) {
  const response = await fetch('/api/v1/accounts/transfers', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(request),
  });
  if (!response.ok) throw await response.json();
  return response.json();
}

// Render loading, 409 duplicate/conflict, 422 insufficient funds,
// 429 retry-after, and server-returned transfer status.`,
      testing: 'Use Testcontainers for PostgreSQL and Kafka. Test debit/credit atomicity, insufficient funds, duplicate idempotency keys, deadlock retry, and outbox delivery.',
      tradeoffs: 'Strong consistency gives correct balances but can serialize hot accounts. Optimistic locking reduces blocking but may increase retries. Kafka keeps audit delivery decoupled but makes the final event asynchronously visible.',
    },
  },
  {
    category: 'JPMC Round Scenario',
    title: 'Build a React page that safely displays financial data',
    answer:
      'Use TypeScript props, controlled inputs, accessible components, and a single data-loading state. Fetch with an AbortController, invalidate stale responses, handle 401/403/429/5xx, and never format currency or risk decisions only on the client. Render monetary values from server-authoritative minor units, use stable keys, memoize expensive derived values only after measurement, and prevent sensitive data from appearing in logs.',
    endToEnd: {
      requirements: 'Display owned accounts, prevent stale balances, handle loading and API failures, remain accessible, and keep currency values server-controlled.',
      diagram: 'React + TanStack Query → API Gateway → Spring Account API → PostgreSQL\n             ↘ Abort stale request\n             ↘ 401/403/429/5xx UI states',
      sql: `SELECT account_id, balance_minor, currency, updated_at
FROM accounts
WHERE owner_id = :ownerId
ORDER BY account_id;`,
      spring: `@GetMapping("/api/v1/accounts")
@PreAuthorize("hasAuthority('ACCOUNT_READ')")
Page<AccountResponse> accounts(
    @AuthenticationPrincipal Jwt jwt,
    @RequestParam(defaultValue = "0") int page) {
  return accountService.findOwnedBy(jwt.getSubject(), page);
}

record AccountResponse(
  String id,
  long balanceMinor,
  String currency,
  Instant updatedAt
) {}`,
      react: `type Account = {
  id: string;
  balanceMinor: number;
  currency: string;
  updatedAt: string;
};

function useAccounts() {
  return useQuery({
    queryKey: ['accounts'],
    queryFn: () =>
      fetch('/api/v1/accounts', { credentials: 'include' })
        .then(response => {
          if (!response.ok) throw new Error(String(response.status));
          return response.json();
        }),
    staleTime: 15_000,
  });
}

function formatMoney(account: Account) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: account.currency,
  }).format(account.balanceMinor / 100);
}`,
      testing: 'Test loading, empty, 401, 403, 429, timeout, refresh, stale data, keyboard navigation, screen readers, and currency formatting.',
      tradeoffs: 'Polling is simple but creates load. SSE or WebSocket provides freshness but requires reconnection, authentication, and event-version handling.',
    },
  },
  {
    category: 'JPMC Round Scenario',
    title: 'Explain how you would migrate a monolith to microservices',
    answer:
      'Start with a business-capability and data-owner map. Extract one bounded context behind a strangler interface, maintain dual-write or an outbox only temporarily, and add observability before migration. Prefer domain events and an API contract. Expand with feature flags and rollback plans. Avoid distributed transactions when a saga or eventual-consistency workflow is more suitable.',
    endToEnd: {
      requirements: 'Reduce migration risk, preserve user behavior, keep ownership clear, migrate one bounded context, and maintain an immediate rollback path.',
      diagram: 'Users → Strangler Gateway → Legacy App / Accounts Microservice\n                                    ↘ Shared Migration DB\n                                     ↘ Outbox → Kafka',
      sql: `CREATE TABLE migration_outbox (
  id UUID PRIMARY KEY,
  aggregate_id VARCHAR(100),
  event_type VARCHAR(100),
  payload JSONB,
  published_at TIMESTAMP NULL
);

CREATE TABLE shadow_reads (
  request_id UUID PRIMARY KEY,
  legacy_result JSONB,
  microservice_result JSONB,
  mismatch BOOLEAN
);`,
      spring: `@RestController
@RequestMapping("/api/v1/accounts")
class AccountStranglerController {
  private final LegacyClient legacy;
  private final AccountService accounts;

  @GetMapping("/{id}")
  AccountResponse find(@PathVariable String id) {
    if (featureFlags.accountsServiceEnabled()) {
      return accounts.find(id);
    }
    return legacy.find(id);
  }
}

@Transactional
void createAccount(CreateAccountCommand command) {
  Account account = accountRepository.save(Account.from(command));
  outboxRepository.save(MigrationEvent.accountCreated(account));
}`,
      react: `const request = await fetch('/api/v1/accounts/current');
const account = await request.json();

// Use the same API contract during migration.
// Use one feature-flagged client adapter per bounded context.
// Log contract mismatch only with privacy-safe identifiers.`,
      testing: 'Run shadow reads, contract tests, CDC reconciliation, replay tests, rollback drills, and compare legacy versus microservice outputs.',
      tradeoffs: 'A strangler gateway controls rollout but may become a routing bottleneck. Shared databases speed migration but delay true ownership. Dual writes are transitional and should be replaced by events and the outbox.',
    },
  },
  {
    category: 'JPMC Round Scenario',
    title: 'Design secure AWS deployment for a Spring Boot application',
    answer:
      'Deploy containers to ECS or EKS behind an Application Load Balancer. Place private subnets around services and databases, terminate TLS at the edge or load balancer, use IAM roles rather than access keys, store secrets in Secrets Manager, and rotate credentials. Use RDS Multi-AZ for relational data, CloudWatch for metrics and alarms, and least-privilege security groups. Deploy with immutable artifacts and a rolling or canary release.',
    endToEnd: {
      requirements: 'Protect data, meet availability targets, separate public and private networks, support zero-downtime release, and retain audit and operational visibility.',
      diagram: 'Internet → WAF/ALB → ECS/EKS Private Subnets → Spring Boot\n                                      ↘ RDS Multi-AZ\n                                      ↘ Secrets Manager/IAM\n                                      ↘ CloudWatch/X-Ray',
      sql: `CREATE TABLE audit_events (
  event_id UUID PRIMARY KEY,
  actor_id VARCHAR(100),
  action VARCHAR(100),
  resource_id VARCHAR(100),
  created_at TIMESTAMP NOT NULL
);

CREATE INDEX idx_audit_resource
ON audit_events(resource_id, created_at DESC);`,
      spring: `@RestController
@RequestMapping("/api/v1")
class HealthController {
  @GetMapping("/private/status")
  Status status(@AuthenticationPrincipal Jwt jwt) {
    return new Status("healthy", jwt.getSubject());
  }
}

@Configuration
class AwsConfig {
  @Bean
  AuditService auditService(CloudWatchAuditClient client) {
    return new CloudWatchAuditService(client);
  }
}`,
      react: `async function loadPrivateStatus() {
  const response = await fetch('/api/v1/private/status', {
    credentials: 'include',
  });
  if (response.status === 401) redirectToLogin();
  if (!response.ok) throw new Error('Service unavailable');
  return response.json();
}`,
      testing: 'Test IAM denial, TLS, secrets rotation, RDS failover, unhealthy targets, rolling and rollback deployment, WAF rules, and audit delivery.',
      tradeoffs: 'ECS is simpler for container operations. EKS offers Kubernetes portability but carries higher operational cost. Multi-AZ improves availability while cross-region adds latency and replication complexity.',
    },
  },
];

const springDesignUseCases = [
  {
    title: 'Design a high-volume account transaction API',
    answer: 'Use Spring Boot REST controllers, Bean Validation, Spring Security, an idempotent command service, pessimistic or optimistic locking, a relational ledger, and an outbox publisher. Keep the write transaction short, store an idempotency key, publish account events, and expose metrics and audit logs.',
    diagram: 'Client → API Gateway → Spring Security → Transaction Service → RDS PostgreSQL\n                                      ↘ Outbox → Kafka → Audit/Notifications',
    code: `@Transactional
public TransferResponse transfer(TransferRequest request) {
  idempotencyStore.find(request.idempotencyKey()).ifPresent(record -> {
    throw new DuplicateRequestException(record);
  });

  accountRepository.debit(request.fromAccount(), request.amount());
  accountRepository.credit(request.toAccount(), request.amount());
  outboxRepository.save(new AccountTransferredEvent(request));
  return TransferResponse.accepted(request.idempotencyKey());
}`,
  },
  {
    title: 'Design a stock or rate-feed ingestion service',
    answer: 'Use WebClient or a scheduled poller for external feeds, Kafka or a durable queue for fan-out, a Redis cache for hot latest values, and a time-series or relational store for history. Separate ingestion from API serving, detect stale and late updates, and use timestamps plus sequence numbers.',
    diagram: 'Market Feed → Spring WebClient → Kafka → Enrichment Service\n                                      ↘ Redis Latest Value\n                                      ↘ Time-Series/DB History',
    code: `@Scheduled(fixedDelayString = "\${feed.poll-delay}")
void poll() {
  webClient.get().uri(feedUrl)
    .retrieve()
    .bodyToMono(FeedSnapshot.class)
    .subscribe(snapshot -> kafkaTemplate.send("market-feed", snapshot));
}`,
  },
  {
    title: 'Design a bank notification service',
    answer: 'Model notifications as immutable events. Use Kafka consumers, a delivery state machine, idempotency, retries with exponential backoff, and a DLQ. Send email or push through providers, store delivery status, and support audit and user preferences.',
    diagram: 'Account Service → Outbox → Kafka → Notification Consumer\n                                      ↘ Email/SMS/Push\n                                      ↘ Retry Topic / DLQ',
    code: `@KafkaListener(topics = "account-events")
@RetryableTopic(attempts = "4", backoff = @Backoff(delay = 1000))
void handle(AccountEvent event) {
  notificationStore.markInProgress(event.eventId());
  provider.send(notificationMapper.toMessage(event));
  notificationStore.markDelivered(event.eventId());
}`,
  },
  {
    title: 'Design an order and payment workflow',
    answer: 'Use the saga pattern instead of one distributed transaction. Create an order, reserve inventory, authorize payment, publish events, and compensate each step when later steps fail. Store saga state and use the outbox pattern for reliable events.',
    diagram: 'Order API → Saga Orchestrator → Inventory → Payment → Fulfillment\n                         ↘ compensation for each step',
    code: `@Transactional
OrderResponse create(OrderCommand command) {
  Order order = orderRepository.save(Order.pending(command));
  outboxRepository.save(OrderCreatedEvent.forOrder(order));
  return OrderResponse.pending(order.getId());
}

@KafkaListener(topics = "payment-failed")
void compensate(PaymentFailedEvent event) {
  orderService.cancelAndRestoreInventory(event.orderId());
}`,
  },
  {
    title: 'Design a file upload and statement processing system',
    answer: 'Receive a multipart upload, validate file type and size, store the object in S3, create a database record, and publish a processing event. Scale workers independently, process idempotently, send status updates, and quarantine malicious or invalid files.',
    diagram: 'Client → Upload API → S3\n             ↘ metadata DB\n             ↘ Kafka → Worker → Parser/Validation → Result Store',
    code: `@PostMapping(value = "/statements", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
StatementResponse upload(@RequestParam MultipartFile file) {
  String objectKey = storageService.store(file);
  Statement statement = statementRepository.save(Statement.pending(objectKey));
  kafkaTemplate.send("statement-uploaded", statement.event());
  return StatementResponse.pending(statement.getId());
}`,
  },
  {
    title: 'Design an audit and compliance service',
    answer: 'Capture append-only audit events close to the source transaction. Use an immutable model, correlation and actor identifiers, HMAC or signatures where required, encrypted storage, retention policies, and access-controlled search. Never write sensitive values into normal application logs.',
    diagram: 'Services → Transaction + Outbox → Kafka → Audit Ingestor → Immutable Store\n                                      ↘ Search Index\n                                      ↘ Alert/Retention',
    code: `AuditEvent event = AuditEvent.builder()
  .actor(SecurityContextHolder.getContext().getAuthentication().getName())
  .action("ACCOUNT_UPDATE")
  .correlationId(MDC.get("correlationId"))
  .resourceId(accountId)
  .result("SUCCESS")
  .build();
auditRepository.append(event);`,
  },
];

const sqlQuestions = [
  ['How do PRIMARY KEY and UNIQUE constraints differ?', 'A primary key uniquely identifies each row and cannot contain NULL. A table usually has one primary key, while unique constraints may exist on several columns and commonly allow one or multiple NULLs depending on the database.'],
  ['What is the difference between INNER JOIN and LEFT JOIN?', 'INNER JOIN returns rows with matching values in both tables. LEFT JOIN returns every left-table row and NULLs for unmatched right-side columns.'],
  ['How do WHERE and HAVING differ?', 'WHERE filters individual rows before grouping. HAVING filters grouped rows after GROUP BY and aggregate functions.'],
  ['What is a window function?', 'A window function computes a value across related rows without collapsing the result. Example: ROW_NUMBER(), RANK(), LAG(), and SUM(...) OVER (...).'],
  ['What is an index and why can it be expensive?', 'An index accelerates lookups and ordering but requires disk and memory and increases insert, update, and delete cost. Choose indexes based on query predicates and access patterns.'],
  ['What is a composite index?', 'A composite index contains several columns in a defined order. It supports prefixes of that order, so column order should follow WHERE, JOIN, and sorting patterns.'],
  ['What is a clustered index?', 'A clustered index determines the physical row order for a table. A table normally has at most one clustered index, and other indexes point to the clustered key.'],
  ['What is an execution plan?', 'An execution plan is the database optimizer decision for reading tables, joining rows, using indexes, sorting, and aggregating. EXPLAIN or EXPLAIN ANALYZE helps locate bottlenecks.'],
  ['What is a N+1 SQL problem?', 'N+1 occurs when one query loads parent rows and N additional queries load a child collection or relationship. Use joins, fetch joins, IN queries, projections, or batching.'],
  ['How do transactions and isolation levels work?', 'A transaction groups SQL operations for atomic commit or rollback. Isolation levels control visibility and anomalies such as dirty, non-repeatable, and phantom reads.'],
  ['What is an optimistic lock?', 'Optimistic locking detects concurrent updates using a version or timestamp. The update fails or is retried when the stored version has changed.'],
  ['What is a pessimistic lock?', 'Pessimistic locking asks the database to hold a row or range lock while a transaction updates it. It can avoid lost updates but may reduce concurrency or cause blocking.'],
  ['What is ACID?', 'ACID means atomicity, consistency, isolation, and durability. A transaction is all-or-nothing, follows constraints, is isolated from concurrency as defined, and remains durable after commit.'],
  ['What is database normalization?', 'Normalization removes redundant data and update anomalies through structured tables and relationships. It is often balanced with controlled denormalization for read performance.'],
  ['What is the difference between UNION and UNION ALL?', 'UNION combines result sets and removes duplicate rows. UNION ALL keeps duplicates and avoids the deduplication work.'],
  ['What is a CTE?', 'A Common Table Expression defines a named temporary result inside a query using WITH. Recursive CTEs can traverse hierarchies.'],
  ['How would you find duplicate records?', 'Use GROUP BY and HAVING COUNT(*) > 1 on the business-identity columns. Prefer ROW_NUMBER() when duplicate rows must be selected for deletion or review.'],
  ['How would you calculate a running total?', 'Use SUM(amount) OVER (ORDER BY created_at ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW).'],
  ['How would you find the highest salary per department?', 'Use ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC), or DENSE_RANK() if ties should share the same rank.'],
  ['What is a deadlock?', 'A deadlock occurs when transactions wait for locks held by each other. Prevent it with consistent lock order, short transactions, indexes, and retry policies.'],
  ['What is pagination and why avoid large offsets?', 'Keyset pagination uses the last seen sort key and is stable and efficient. Large OFFSET values require the database to scan and discard many rows.'],
  ['How do you protect against SQL injection?', 'Use parameterized queries or JPA named parameters. Never concatenate untrusted values into SQL strings or identifiers.'],
  ['What is database sharding?', 'Sharding partitions data across independent databases using a shard key. It improves scale but increases cross-shard query, transaction, and rebalancing complexity.'],
  ['What is read replica replication?', 'A primary database receives writes and asynchronous or semi-synchronous replicas serve reads. Applications must handle replication lag and route critical reads appropriately.'],
].map(([title, answer], index) => ({
  id: `SQL-${index + 1}`,
  category: 'SQL',
  number: `SQL-${index + 1}`,
  title,
  blocks: [
    { type: 'paragraph', text: answer },
    { type: 'subheading', text: 'SQL example' },
    { type: 'code', text: getSqlExample(title) },
  ],
}));

function getSqlExample(title) {
  const normalized = title.toLowerCase();
  if (normalized.includes('join')) {
    return `SELECT a.account_id, t.amount, t.status
FROM accounts a
LEFT JOIN transactions t ON t.account_id = a.account_id
WHERE a.status = 'ACTIVE';`;
  }
  if (normalized.includes('where') || normalized.includes('having')) {
    return `SELECT department_id, COUNT(*) AS employee_count
FROM employees
WHERE active = TRUE
GROUP BY department_id
HAVING COUNT(*) >= 10;`;
  }
  if (normalized.includes('window') || normalized.includes('running')) {
    return `SELECT
  transaction_id,
  amount,
  SUM(amount) OVER (
    PARTITION BY account_id
    ORDER BY created_at
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_balance
FROM transactions;`;
  }
  if (normalized.includes('index')) {
    return `CREATE INDEX idx_transactions_account_created
ON transactions(account_id, created_at DESC);

SELECT *
FROM transactions
WHERE account_id = 1001
ORDER BY created_at DESC
LIMIT 20;`;
  }
  if (normalized.includes('duplicate')) {
    return `SELECT email, COUNT(*) AS count
FROM customers
GROUP BY email
HAVING COUNT(*) > 1;`;
  }
  if (normalized.includes('highest salary')) {
    return `SELECT department_id, employee_name, salary
FROM (
  SELECT department_id, employee_name, salary,
         ROW_NUMBER() OVER (
           PARTITION BY department_id
           ORDER BY salary DESC
         ) AS rn
  FROM employees
) ranked
WHERE rn = 1;`;
  }
  if (normalized.includes('pagination')) {
    return `SELECT id, created_at, description
FROM transactions
WHERE (created_at, id) < (:lastCreatedAt, :lastId)
ORDER BY created_at DESC, id DESC
LIMIT 20;`;
  }
  if (normalized.includes('sql injection')) {
    return `PreparedStatement statement = connection.prepareStatement(
  "SELECT * FROM accounts WHERE owner_id = ?"
);
statement.setString(1, ownerId);
ResultSet result = statement.executeQuery();`;
  }
  if (normalized.includes('transaction') || normalized.includes('acid')) {
    return `BEGIN;

UPDATE accounts
SET balance = balance - 100
WHERE account_id = 1;

UPDATE accounts
SET balance = balance + 100
WHERE account_id = 2;

COMMIT;`;
  }
  if (normalized.includes('union')) {
    return `SELECT account_id FROM active_accounts
UNION ALL
SELECT account_id FROM suspended_accounts;

-- UNION removes duplicates; UNION ALL preserves all rows.`;
  }
  if (normalized.includes('cte')) {
    return `WITH recent AS (
  SELECT *
  FROM transactions
  WHERE created_at >= CURRENT_TIMESTAMP - INTERVAL '30 days'
)
SELECT account_id, SUM(amount) AS volume
FROM recent
GROUP BY account_id;`;
  }
  if (normalized.includes('replica')) {
    return `-- Application routing example:
-- Writes -> primary datasource
jdbc:postgresql://primary-db:5432/accounts

-- Critical reads -> primary
-- Analytics/read-tolerant queries -> replica
jdbc:postgresql://read-replica:5432/accounts`;
  }
  return `SELECT *
FROM accounts
WHERE account_status = 'ACTIVE'
ORDER BY account_id
LIMIT 20;`;
}

function getSpringDiagram(title) {
  const normalized = title.toLowerCase();
  if (normalized.includes('security')) return 'Client → JWT Filter → Security Filter Chain → Authorization → Controller';
  if (normalized.includes('transaction')) return 'Controller → @Transactional Service → Repository → Database\n                                ↘ rollback on exception';
  if (normalized.includes('jpa') || normalized.includes('n+1') || normalized.includes('repository')) return 'Service → Repository Interface → JPA Entity Manager → Database\n                      ↘ Fetch Plan / Join / Entity Graph';
  if (normalized.includes('aop')) return 'Caller → Proxy/Aspect → Target Method\n          ↓ logging, transaction, security';
  if (normalized.includes('kafka') || normalized.includes('messag')) return 'Producer → Kafka Topic → Consumer Group → Retry Topic / DLQ';
  if (normalized.includes('actuator') || normalized.includes('tracing') || normalized.includes('profile')) return 'Application → Actuator/Micrometer → Metrics Server → Alerts';
  if (normalized.includes('retry') || normalized.includes('circuit')) return 'Service → Circuit/Retry Wrapper → External Dependency\n                  ↘ open circuit / fallback';
  if (normalized.includes('rest') || normalized.includes('mapping') || normalized.includes('controller')) return 'HTTP Client → DispatcherServlet → Handler Mapping → Controller → JSON';
  if (normalized.includes('bean') || normalized.includes('container') || normalized.includes('context') || normalized.includes('component')) return 'Configuration/Annotations → Spring Context → Bean Registry → Dependency Injection';
  if (normalized.includes('auto') || normalized.includes('starter') || normalized.includes('embedded')) return 'Classpath + properties → AutoConfiguration → Default Beans → Embedded Server';
  return 'Client/Request → Spring Application → Service → Repository/Dependency\n                         ↘ result or exception';
}

function getSpringCode(title) {
  const normalized = title.toLowerCase();
  if (normalized.includes('rest') || normalized.includes('mapping') || normalized.includes('controller')) {
    return `@RestController
@RequestMapping("/api/accounts")
class AccountController {
  private final AccountService service;

  @GetMapping("/{id}")
  AccountResponse find(@PathVariable long id) {
    return service.find(id);
  }
}`;
  }
  if (normalized.includes('security')) {
    return `@Configuration
@EnableMethodSecurity
class SecurityConfig {
  @Bean
  SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    return http
      .csrf(csrf -> csrf.disable())
      .authorizeHttpRequests(auth -> auth
        .requestMatchers("/actuator/health").permitAll()
        .anyRequest().authenticated())
      .oauth2ResourceServer(oauth -> oauth.jwt(jwt -> {}))
      .build();
  }
}`;
  }
  if (normalized.includes('transaction')) {
    return `@Service
class PaymentService {
  @Transactional
  void transfer(TransferRequest request) {
    debitRepository.debit(request.from(), request.amount());
    creditRepository.credit(request.to(), request.amount());
  }
}`;
  }
  if (normalized.includes('jpa') || normalized.includes('n+1')) {
    return `@EntityGraph(attributePaths = "items")
@Query("select o from Order o")
List<Order> findAllWithItems();

// Or with a fetch join:
@Query("select o from Order o join fetch o.items")
List<Order> findAllWithItems();`;
  }
  if (normalized.includes('kafka')) {
    return `@Service
class AccountEventPublisher {
  private final KafkaTemplate<String, AccountEvent> kafka;

  void publish(AccountEvent event) {
    kafka.send("account-events", event.accountId(), event);
  }
}`;
  }
  if (normalized.includes('exception')) {
    return `@RestControllerAdvice
class ApiExceptionHandler {
  @ExceptionHandler(AccountNotFoundException.class)
  ProblemDetail handle(AccountNotFoundException ex) {
    ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.NOT_FOUND);
    problem.setDetail(ex.getMessage());
    return problem;
  }
}`;
  }
  if (normalized.includes('retry')) {
    return `@Retryable(
  retryFor = ExternalServiceUnavailableException.class,
  maxAttempts = 3,
  backoff = @Backoff(delay = 500, multiplier = 2)
)
ExternalResponse call(ExternalRequest request) {
  return externalClient.call(request);
}`;
  }
  if (normalized.includes('circuit')) {
    return `@CircuitBreaker(name = "payments", fallbackMethod = "fallback")
PaymentResponse pay(PaymentRequest request) {
  return paymentClient.pay(request);
}

PaymentResponse fallback(PaymentRequest request, Throwable error) {
  return PaymentResponse.pending("Payment queued for retry");
}`;
  }
  if (normalized.includes('actuator')) {
    return `management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics,prometheus
  endpoint:
    health:
      show-details: when_authorized`;
  }
  if (normalized.includes('profile')) {
    return `@Configuration
@Profile("prod")
class ProductionConfig {
  @Bean
  PaymentGateway paymentGateway() {
    return new AwsPaymentGateway();
  }
}`;
  }
  if (normalized.includes('aop')) {
    return `@Aspect
@Component
class AuditAspect {
  @Around("@annotation(Audited)")
  Object audit(ProceedingJoinPoint joinPoint) throws Throwable {
    long started = System.nanoTime();
    try {
      return joinPoint.proceed();
    } finally {
      auditStore.record(joinPoint.getSignature().getName(), started);
    }
  }
}`;
  }
  if (normalized.includes('jpa')) {
    return `@Entity
class Account {
  @Id
  @GeneratedValue
  private Long id;

  @Column(nullable = false)
  private String ownerId;

  @Column(nullable = false)
  private BigDecimal balance;
}`;
  }
  return `@Service
class InterviewService {
  private final InterviewRepository repository;

  InterviewResult execute(String requestId) {
    return repository.findByRequestId(requestId)
      .orElseThrow(() -> new NotFoundException(requestId));
  }
}`;
}

const springQuestions = [
  ['What is Spring Boot?', 'Spring Boot is an opinionated Spring application framework that provides auto-configuration, embedded servers, dependency management, production metrics, and starter dependencies.'],
  ['What is dependency injection?', 'Dependency injection lets the Spring container create and supply collaborators through constructors, setters, or fields. Constructor injection is generally preferred because it makes required dependencies explicit and testable.'],
  ['What is Spring IoC container?', 'The IoC container manages bean creation, configuration, dependency wiring, and lifecycle. Core interfaces include BeanFactory and the ApplicationContext.'],
  ['What is an application context?', 'An application context is a BeanFactory with enterprise features such as component scanning, lifecycle callbacks, internationalization, environment access, and event publication.'],
  ['What is a Spring Bean?', 'A bean is an object created and managed by the Spring IoC container. Beans are declared with annotations or Java configuration and are identified by names or types.'],
  ['What is component scanning?', 'Component scanning discovers classes annotated with stereotypes such as @Component, @Service, @Repository, and @Controller and registers them as beans.'],
  ['What does @SpringBootApplication do?', 'It combines @Configuration, @EnableAutoConfiguration, and @ComponentScan. It starts auto-configuration and scanning from the application package.'],
  ['How does Spring Boot auto-configuration work?', 'Auto-configuration uses classpath libraries, bean conditions, and application properties to create default beans only when the application has not defined a conflicting bean.'],
  ['What is Spring Boot starter?', 'A starter is a dependency bundle that brings in a framework area and its compatible dependencies. For example, spring-boot-starter-web includes an embedded server and Spring MVC.'],
  ['What is an embedded server?', 'Spring Boot can package a server such as Tomcat or Jetty inside the application, so it runs through a Java process instead of deploying to an external server.'],
  ['What is @RestController?', '@RestController combines @Controller and @ResponseBody. Methods return serialized response data rather than view names.'],
  ['What is @RequestMapping?', '@RequestMapping maps HTTP requests to handler methods. Specialized annotations include @GetMapping, @PostMapping, @PutMapping, and @DeleteMapping.'],
  ['What is @RequestParam vs @PathVariable?', '@RequestParam reads a query or form parameter. @PathVariable reads a value embedded in the URL path.'],
  ['How does Spring Security protect a REST API?', 'Configure authentication, authorization, password or token handling, CSRF policy, CORS, security headers, and endpoint rules. JWT bearer APIs commonly validate a signed token and apply method or URL authorization.'],
  ['What is Spring AOP?', 'Aspect-Oriented Programming separates cross-cutting concerns such as logging, security, and transactions from business code using aspects and advice around join points.'],
  ['What is a Spring transaction?', 'A transaction groups operations so they commit together or roll back when failures occur. @Transactional uses a proxy or aspect to manage the transaction boundary.'],
  ['What is JPA in Spring?', 'Spring Data JPA uses JPA repositories and entity mappings to reduce SQL and CRUD implementation code while allowing JPQL or native queries where needed.'],
  ['What is N+1 query problem?', 'An N+1 problem loads a collection with one query and then executes one additional query for each item. Fix it with fetch joins, entity graphs, projections, or explicit batching.'],
  ['What is Spring Actuator?', 'Actuator exposes health, metrics, environment, and operational endpoints for monitoring and management. Production endpoints should be secured and limited.'],
  ['What is Spring Profile?', 'Profiles activate environment-specific configuration such as dev, test, or prod. Use @Profile or spring.profiles.active and externalized properties.'],
  ['What is an exception handler?', '@ControllerAdvice and @ExceptionHandler centralize API error handling and return consistent status codes and response bodies.'],
  ['What is Spring Retry?', 'Spring Retry retries a call according to policy, backoff, and exception conditions. Retries must be bounded and only used for operations that are safe to repeat.'],
  ['What is circuit breaker?', 'A circuit breaker stops repeated calls to a failing dependency, moves to a fallback or open state, and periodically probes recovery.'],
  ['What is distributed tracing?', 'Distributed tracing assigns a trace ID and span IDs across HTTP and messaging calls so one request can be followed through multiple services.'],
  ['How do Spring services publish Kafka messages?', 'Define a producer template or KafkaTemplate and topic configuration. Add idempotency and an outbox for database-plus-event consistency. Consumers use acknowledgements and a retry or DLQ strategy.'],
].map(([title, answer], index) => ({
  id: `Spring-Boot-${index + 1}`,
  category: 'Spring Boot',
  number: `SB-${index + 1}`,
  title,
  blocks: [
    { type: 'paragraph', text: answer },
    { type: 'subheading', text: 'Architecture diagram' },
    { type: 'diagram', text: getSpringDiagram(title) },
    { type: 'subheading', text: 'Java code example' },
    { type: 'code', text: getSpringCode(title) },
  ],
}));

function cleanText(value) {
  return value
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDevinterview(markdown, category) {
  const lines = markdown.split(/\r?\n/);
  const questions = [];
  let current = null;
  let code = '';
  let insideCode = false;

  lines.forEach((line) => {
    const heading = line.match(/^##\s+\d+\.\s+(.+)$/);
    if (heading) {
      if (current) questions.push(current);
      current = {
        id: `${category}-${questions.length + 1}`,
        category,
        number: `${category}-${questions.length + 1}`,
        title: cleanText(heading[1]),
        blocks: [],
      };
      code = '';
      return;
    }
    if (!current) return;
    const trimmed = line.trim();
    if (/^```/.test(trimmed)) {
      if (insideCode) {
        current.blocks.push({ type: 'code', text: code.trim() });
        code = '';
      }
      insideCode = !insideCode;
      return;
    }
    if (insideCode) {
      code += `${line}\n`;
      return;
    }
    if (!trimmed || /^<br/i.test(trimmed) || /^#{2,6}\s/.test(trimmed)) return;
    if (/^[-*]\s+/.test(trimmed)) {
      current.blocks.push({ type: 'list', items: [cleanText(trimmed.replace(/^[-*]\s+/, ''))] });
      return;
    }
    current.blocks.push({ type: 'paragraph', text: cleanText(trimmed) });
  });
  if (current) questions.push(current);
  return questions;
}

function parseSpringQuestions(markdown) {
  const questions = [];
  let category = 'Spring Boot';

  markdown.split(/\r?\n/).forEach((line) => {
    const section = line.match(/^##\s+(.+)$/);
    if (section) {
      const title = cleanText(section[1]);
      if (/spring|microservice|jee/i.test(title)) category = 'Spring Boot';
      return;
    }
    const match = line.match(/^-\s*(\d+)\s*\.\s*(.+)$/);
    if (!match) return;

    const rest = match[2];
    const split = rest.match(/^([^:？?]+(?::|？|\?)?)\s*(.*)$/);
    const title = cleanText(split?.[1] || rest);
    const answer = cleanText(split?.[2] || rest);
    questions.push({
      id: `Spring Boot-${match[1]}`,
      category,
      number: `SB-${match[1]}`,
      title,
      blocks: [
        { type: 'paragraph', text: answer && answer !== title ? answer : 'Review this concept and explain its purpose, lifecycle, trade-offs, and a practical example.' },
      ],
    });
  });
  return questions;
}

export default function JpmcFullStackCatalog() {
  const [questions, setQuestions] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedId, setSelectedId] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    let active = true;
    Promise.all(sources.map(async (source) => {
      try {
        const response = await fetch(source.raw);
        if (!response.ok) return [];
        const markdown = await response.text();
        return source.category === 'Spring Boot'
          ? parseSpringQuestions(markdown)
          : parseDevinterview(markdown, source.category);
      } catch {
        return [];
      }
    })).then((groups) => {
      if (!active) return;
      const loaded = groups.flat();
      const withScenarios = [
        ...loaded,
        ...springQuestions,
        ...springDesignUseCases.map((useCase, index) => ({
          id: `Spring-Design-${index + 1}`,
          category: 'Spring Boot Design',
          number: `SBD-${index + 1}`,
          title: useCase.title,
          blocks: [
            { type: 'paragraph', text: useCase.answer },
            { type: 'subheading', text: 'Architecture diagram' },
            { type: 'diagram', text: useCase.diagram },
            { type: 'subheading', text: 'Spring Boot example' },
            { type: 'code', text: useCase.code },
          ],
        })),
        ...sqlQuestions,
        ...scenarios.map((scenario, index) => ({
          id: `JPMC-Scenario-${index + 1}`,
          category: scenario.category,
          number: `JPMC-${index + 1}`,
          title: scenario.title,
          blocks: [
            { type: 'subheading', text: 'Interview answer' },
            { type: 'paragraph', text: scenario.answer },
            scenario.endToEnd && { type: 'subheading', text: 'Requirements' },
            scenario.endToEnd && { type: 'paragraph', text: scenario.endToEnd.requirements },
            scenario.endToEnd && { type: 'subheading', text: 'End-to-end architecture' },
            scenario.endToEnd && { type: 'diagram', text: scenario.endToEnd.diagram },
            scenario.endToEnd && { type: 'subheading', text: 'SQL and data model' },
            scenario.endToEnd && { type: 'code', text: scenario.endToEnd.sql },
            scenario.endToEnd && { type: 'subheading', text: 'Spring Boot implementation' },
            scenario.endToEnd && { type: 'code', text: scenario.endToEnd.spring },
            scenario.endToEnd && { type: 'subheading', text: 'React integration' },
            scenario.endToEnd && { type: 'code', text: scenario.endToEnd.react },
            scenario.endToEnd && { type: 'subheading', text: 'Testing' },
            scenario.endToEnd && { type: 'paragraph', text: scenario.endToEnd.testing },
            scenario.endToEnd && { type: 'subheading', text: 'Trade-offs' },
            scenario.endToEnd && { type: 'paragraph', text: scenario.endToEnd.tradeoffs },
          ].filter(Boolean),
        })),
      ];
      setQuestions(withScenarios);
      setSelectedId(withScenarios[0]?.id || '');
      setStatus(withScenarios.length ? 'loaded' : 'empty');
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return questions.filter((question) => {
      const categoryMatches = activeCategory === 'All' || question.category === activeCategory;
      const textMatches =
        !normalized
        || `${question.title} ${question.category} ${question.blocks.map((block) => block.text || '').join(' ')}`
          .toLowerCase()
          .includes(normalized);
      return categoryMatches && textMatches;
    });
  }, [questions, activeCategory, query]);

  const selected =
    filtered.find((question) => question.id === selectedId) || filtered[0];
  const categories = ['All', ...new Set(questions.map((question) => question.category))];

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">JPMC FULL STACK DEVELOPER INTERVIEW</p>
        <h1>Java, React, Spring Boot and AWS</h1>
        <p>
          {status === 'loading'
            ? 'Loading full-stack interview sources...'
            : `${questions.length} questions and scenarios loaded.`}
        </p>
      </header>

      <div className="jpmc-category-bar" aria-label="Technology categories">
        {categories.map((category) => (
          <button
            type="button"
            key={category}
            className={activeCategory === category ? 'active' : ''}
            onClick={() => {
              setActiveCategory(category);
              setSelectedId('');
            }}
          >
            {category}
          </button>
        ))}
      </div>

      {status === 'loaded' && (
        <div className="system-design-layout jpmc-layout">
          <aside className="system-topic-browser">
            <input
              className="question-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Java, React, Spring or AWS"
            />
            <div className="system-topic-list">
              {filtered.map((question) => (
                <button
                  type="button"
                  key={question.id}
                  className={selected?.id === question.id ? 'system-topic active' : 'system-topic'}
                  onClick={() => setSelectedId(question.id)}
                >
                  <span>{question.number}</span>
                  <strong>{question.title}</strong>
                  <em>{question.category}</em>
                </button>
              ))}
            </div>
          </aside>

          {selected && (
            <section className="catalog-answer jpmc-answer">
              <div className="panel-title">
                <span>{selected.category}</span>
                <strong>{selected.number}</strong>
              </div>
              <div className="catalog-answer-content system-answer">
                <h2>{selected.title}</h2>
                {selected.blocks.map((block, index) => {
                  if (block.type === 'list') {
                    return (
                      <ul key={index}>
                        {block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}
                      </ul>
                    );
                  }
                  if (block.type === 'code') {
                    return <pre key={index}><code>{block.text}</code></pre>;
                  }
                  if (block.type === 'subheading') {
                    return <h3 key={index}>{block.text}</h3>;
                  }
                  if (block.type === 'diagram') {
                    return (
                      <div className="spring-diagram" key={index}>
                        {block.text.split('\n').map((line, lineIndex) => (
                          <div className="spring-diagram-line" key={lineIndex}>{line}</div>
                        ))}
                      </div>
                    );
                  }
                  return <p key={index}>{block.text}</p>;
                })}
              </div>
              <div className="jpmc-source-links">
                {sources.map((source) => (
                  <a key={source.category} href={source.source} target="_blank" rel="noreferrer">
                    {source.category} source →
                  </a>
                ))}
                <a href="https://spring.io/guides" target="_blank" rel="noreferrer">
                  Spring Boot guides →
                </a>
              </div>
            </section>
          )}
        </div>
      )}
    </article>
  );
}
