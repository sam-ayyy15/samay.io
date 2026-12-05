// Content for the tech-stack balls and the panel that opens when one is
// clicked. Ordered the way data moves through a pipeline, so "Next" walks it.
// Every "how I used it" line and figure comes from a linked repo, its run
// report, or the Career section. No speed or volume claims.

export type ToolLink = { label: string; href: string };

export type Tool = {
  id: string;
  name: string;
  /** Small note after the name, e.g. "via Redpanda". */
  sub?: string;
  image: string;
  tag: string;
  usedIn: string;
  /** One plain sentence. Words wrapped in *asterisks* are highlighted. */
  what: string;
  why: { title: string; text: string }[];
  /** Steps of the pipeline the tool sits in; `active` is this tool's step. */
  /** Steps of the pipeline the tool sits in; `active` marks this tool's
   *  step(s). Labels stay short: the steps run on one line on desktop. */
  pipeline: { nodes: string[]; active: number[]; note?: string };
  project: string;
  story: string;
  stat: { value: string; label: string };
  links: ToolLink[];
  /** Ids of three tools it is used with; they orbit the ball in the panel. */
  orbit: string[];
};

const INVENTORY = "https://github.com/sam-ayyy15/realtime-inventory-sync-engine";
const FLIGHT = "https://github.com/sam-ayyy15/realtime-flight-data-pipeline";
const WAREHOUSE = "https://github.com/sam-ayyy15/Data_Warehouse_Prototype";
const ZEPTO = "https://github.com/sam-ayyy15/zepto-SQL-data-analysis-project";

const breakdown = { label: "Breakdown", href: "#impact" };
const experience = { label: "Experience", href: "#experience" };
const code = (href: string) => ({ label: "Code", href });

export const tools: Tool[] = [
  {
    id: "python",
    name: "Python",
    image: "/images/python.webp",
    tag: "Language",
    usedIn: "Used in 2 projects",
    what: "The language I write almost all my *pipeline code* in, from *pulling data* to *testing* it.",
    why: [
      { title: "Libraries for everything", text: "Kafka, Spark, Airflow and databases all have Python clients" },
      { title: "Easy to read", text: "Teammates can follow and review the logic" },
      { title: "One language end to end", text: "Ingest, transform, test and serve" },
    ],
    pipeline: { nodes: ["Orders", "Validator", "Spark job", "API", "Run report"], active: [1, 2, 3, 4], note: "Every red step is Python code" },
    project: "Inventory Sync Engine",
    story:
      "The validator, the Spark job, the API and the run report are all Python. 65 unit tests run in CI on every push, so a change that breaks counting fails before it merges.",
    stat: { value: "65", label: "tests run in CI on every push" },
    links: [breakdown, code(INVENTORY)],
    orbit: ["pandas", "spark", "airflow"],
  },
  {
    id: "pandas",
    name: "pandas",
    image: "/images/stack/pandas.webp",
    tag: "Data wrangling",
    usedIn: "Used in 1 project",
    what: "A Python library for loading a *table* into memory and *cleaning* it with a few lines of code.",
    why: [
      { title: "Fast to explore", text: "Filter, group and join in one line" },
      { title: "Cleans messy data", text: "Fix types, drop or fill gaps" },
      { title: "Reads anything", text: "CSV, JSON, Excel and SQL" },
    ],
    pipeline: { nodes: ["Raw JSON", "pandas clean", "Silver CSV", "Gold KPIs"], active: [1] },
    project: "Flight Data ETL",
    story:
      "The Silver step turns the API's raw arrays into a clean table. Rows without a callsign or country are dropped rather than filled, because a made-up value would quietly skew the per-country counts.",
    stat: { value: "6,529", label: "of 6,759 aircraft kept in one real batch" },
    links: [breakdown, code(FLIGHT)],
    orbit: ["python", "duckdb", "airflow"],
  },
  {
    id: "kafka",
    name: "Kafka",
    sub: "via Redpanda",
    image: "/images/stack/kafka.webp",
    tag: "Streaming · Message queue",
    usedIn: "Used in 1 project",
    what: "A queue that keeps every event in *order*, so *nothing* is *lost* if the program reading it crashes.",
    why: [
      { title: "Replay", text: "Read old events again after a failure" },
      { title: "Decouple", text: "Senders and readers run at their own pace" },
      { title: "Absorb spikes", text: "Bursts of orders wait in line instead of crashing the system" },
    ],
    pipeline: { nodes: ["Orders", "Kafka", "Validator", "Spark", "Postgres"], active: [1] },
    project: "Inventory Sync Engine",
    story:
      "When I killed Spark mid-stream, events went missing with no error. Replaying them from Kafka with duplicate-safe writes got every one back. Topics are keyed by warehouse, so each warehouse's events stay in order.",
    stat: { value: "1,612", label: "events stored once each, 20 duplicates dropped" },
    links: [breakdown, code(INVENTORY)],
    orbit: ["spark", "redis", "postgres"],
  },
  {
    id: "redis",
    name: "Redis",
    image: "/images/stack/redis.webp",
    tag: "In-memory store",
    usedIn: "Used in 1 project",
    what: "A super-fast *memory* store, here used to remember *which events* have *already been seen*.",
    why: [
      { title: "Instant lookups", text: "Answers in well under a millisecond" },
      { title: "Stops duplicates", text: "“Seen this ID before?” in one call" },
      { title: "Shared state", text: "Every worker checks the same list" },
    ],
    pipeline: { nodes: ["Kafka", "Validator", "Redis check", "Spark", "Postgres"], active: [2] },
    project: "Inventory Sync Engine",
    story:
      "The validator checks a Redis key for every event before it reaches Spark. Testing showed one gap: two copies arriving in the same batch were both counted, so I added a second check inside each batch.",
    stat: { value: "20", label: "of 20 duplicate events caught" },
    links: [breakdown, code(INVENTORY)],
    orbit: ["kafka", "spark", "postgres"],
  },
  {
    id: "spark",
    name: "Apache Spark",
    image: "/images/stack/spark.webp",
    tag: "Processing · Streaming & batch",
    usedIn: "Used in 1 project + internship",
    what: "An engine that processes *large data* in *parallel*, either in *batches* or *as it streams in*.",
    why: [
      { title: "Scales out", text: "The same code runs on a laptop or a cluster" },
      { title: "Streaming built in", text: "Windows, watermarks and joins" },
      { title: "SQL or Python", text: "Write it whichever way you prefer" },
    ],
    pipeline: { nodes: ["Kafka", "Validator", "Spark", "Postgres", "FastAPI"], active: [2] },
    project: "Inventory Sync Engine",
    story:
      "Spark Structured Streaming keeps stock up to date, counts sales in 5-minute windows and matches each order to its fulfilment. One event dated six hours ahead froze every window, so the validator now rejects future timestamps. At Glowlogics I wrote PySpark on Databricks.",
    stat: { value: "1,192", label: "of 1,192 stock levels match a full batch recount" },
    links: [breakdown, code(INVENTORY)],
    orbit: ["kafka", "databricks", "deltalake"],
  },
  {
    id: "databricks",
    name: "Databricks",
    image: "/images/stack/databricks.webp",
    tag: "Lakehouse platform",
    usedIn: "Used in my internship",
    what: "A *cloud workspace* for running *Spark* with notebooks, jobs and tables in *one place*.",
    why: [
      { title: "Managed Spark", text: "No cluster setup to maintain" },
      { title: "Notebooks to jobs", text: "Move from exploring to scheduled jobs in one place" },
      { title: "Built for Delta", text: "Reliable tables on cheap storage" },
    ],
    pipeline: { nodes: ["ERP + CRM", "Bronze", "Silver", "Gold"], active: [1, 2, 3], note: "Every layer ran on Databricks" },
    project: "Glowlogics internship",
    story:
      "I built Bronze → Silver → Gold (Medallion) pipelines in PySpark for two companies that had just merged. Their ERP and CRM data described the same customers in different ways. I automated the Silver cleaning and upserts and modelled a star schema for sales reporting.",
    stat: { value: "5 months", label: "Data Engineer Intern, Jan – May 2026" },
    links: [experience],
    orbit: ["spark", "deltalake", "sqlserver"],
  },
  {
    id: "deltalake",
    name: "Delta Lake",
    image: "/images/stack/deltalake.webp",
    tag: "Table format",
    usedIn: "Used in my internship",
    what: "A way to store data *files* that makes them behave like *database tables*, with *safe updates*.",
    why: [
      { title: "Upserts", text: "Update existing rows instead of rewriting files" },
      { title: "All or nothing", text: "A failed write never leaves half a table" },
      { title: "Schema checks", text: "Bad columns are rejected at write time" },
    ],
    pipeline: { nodes: ["ERP + CRM", "Bronze", "Silver", "Gold"], active: [1, 2, 3], note: "Each layer is a Delta table; Silver is updated with MERGE" },
    project: "Glowlogics internship",
    story:
      "Every layer of the Medallion pipeline was a Delta table. Cleaned records were upserted into Silver with MERGE, so a load could be rerun without creating duplicates.",
    stat: { value: "3 layers", label: "Bronze, Silver and Gold, all Delta tables" },
    links: [experience],
    orbit: ["databricks", "spark", "python"],
  },
  {
    id: "airflow",
    name: "Apache Airflow",
    image: "/images/stack/airflow.webp",
    tag: "Orchestration",
    usedIn: "Used in 1 project",
    what: "A *scheduler* that runs pipeline *steps* in the *right order* and retries them when they fail.",
    why: [
      { title: "Schedules", text: "Run every 15 minutes, hourly or nightly" },
      { title: "Dependencies", text: "Step B starts only after step A succeeds" },
      { title: "Visibility", text: "See every run, log and failure in one UI" },
    ],
    pipeline: { nodes: ["OpenSky API", "Ingest", "Clean", "KPIs", "Load", "DuckDB"], active: [1, 2, 3, 4], note: "Airflow runs the 4 red tasks in order, every 15 minutes" },
    project: "Flight Data ETL",
    story:
      "A 4-task DAG pulls every aircraft in the air from the OpenSky API every 15 minutes. If the API returns nothing, the task logs a warning and the next run carries on, so one bad response doesn't fail the DAG.",
    stat: { value: "15 min", label: "between runs, 4 tasks in a row" },
    links: [breakdown, code(FLIGHT)],
    orbit: ["python", "docker", "duckdb"],
  },
  {
    id: "docker",
    name: "Docker",
    image: "/images/stack/docker.webp",
    tag: "Containers",
    usedIn: "Used in 2 projects",
    what: "Packs each service into a *container*, so the *whole system* starts with *one command* on any machine.",
    why: [
      { title: "Same everywhere", text: "No “works on my machine”" },
      { title: "One command", text: "Compose starts every service together" },
      { title: "Clean resets", text: "Start each run from a fresh state" },
    ],
    pipeline: { nodes: ["Redpanda", "Redis", "Spark", "Postgres", "FastAPI"], active: [0, 1, 2, 3, 4], note: "Each service runs in its own container, started with one command" },
    project: "Inventory Sync Engine + Flight ETL",
    story:
      "Both projects run fully in Docker Compose. The streaming stack (Redpanda, Redis, Spark, Postgres and FastAPI) needs about 1.2 GB of memory, so it runs on an 8 GB laptop.",
    stat: { value: "1.2 GB", label: "memory for the whole streaming stack" },
    links: [breakdown, code(INVENTORY)],
    orbit: ["airflow", "kafka", "postgres"],
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    image: "/images/stack/postgres.webp",
    tag: "Database",
    usedIn: "Used in 2 projects",
    what: "A reliable *database* that keeps data *correct*, even when *many writes* happen at once.",
    why: [
      { title: "Upserts", text: "“Insert or update” makes a retry safe" },
      { title: "Trusted", text: "Transactions and constraints protect the data" },
      { title: "Plain SQL", text: "Every analyst and tool can query it" },
    ],
    pipeline: { nodes: ["Kafka", "Spark", "PostgreSQL", "FastAPI"], active: [2] },
    project: "Inventory Sync Engine",
    story:
      "Spark writes stock levels with upserts, so a retried batch can never double-count. Restarting Postgres under load killed the Spark job, so writes now retry with exponential backoff. I also ran the SQL analysis behind my Zepto Power BI report on Postgres.",
    stat: { value: "0", label: "warehouses with negative stock after a full run" },
    links: [breakdown, code(INVENTORY)],
    orbit: ["spark", "fastapi", "powerbi"],
  },
  {
    id: "sqlserver",
    name: "SQL Server",
    image: "/images/stack/sqlserver.webp",
    tag: "Data warehouse",
    usedIn: "Used in 1 project",
    what: "Microsoft's *database*, used here as a *warehouse* that combines *two systems* into one.",
    why: [
      { title: "Stored procedures", text: "Keep the load logic inside the database" },
      { title: "Common in companies", text: "Many ERPs already run on it" },
      { title: "Star schemas", text: "Fast, simple queries for reports" },
    ],
    pipeline: { nodes: ["ERP + CRM", "Bronze", "Silver", "Gold"], active: [1, 2, 3], note: "All three layers live in SQL Server" },
    project: "ERP + CRM Data Warehouse",
    story:
      "Stored procedures load six CSV exports into Bronze, clean them in Silver and expose a star schema in Gold. Customers appeared more than once in the CRM, so Silver keeps only each customer's latest record.",
    stat: { value: "6", label: "source tables joined into one star schema" },
    links: [breakdown, code(WAREHOUSE)],
    orbit: ["databricks", "powerbi", "python"],
  },
  {
    id: "duckdb",
    name: "DuckDB",
    image: "/images/stack/duckdb.webp",
    tag: "Analytics database",
    usedIn: "Used in 1 project",
    what: "A *tiny analytics database* that lives in *one file*, with no server to set up.",
    why: [
      { title: "Zero setup", text: "pip install and query" },
      { title: "Fast analytics", text: "Built for aggregations over many rows" },
      { title: "Local stand-in", text: "Practise warehouse SQL without a cloud bill" },
    ],
    pipeline: { nodes: ["OpenSky API", "Bronze", "Silver", "Gold KPIs", "DuckDB"], active: [4] },
    project: "Flight Data ETL",
    story:
      "Each run adds one row of KPIs, so the table builds into a time series of air traffic. DuckDB allows only one writer at a time, so every task closes its connection to avoid file-lock errors in the next task.",
    stat: { value: "103", label: "countries' aircraft in one real snapshot" },
    links: [breakdown, code(FLIGHT)],
    orbit: ["airflow", "pandas", "python"],
  },
  {
    id: "fastapi",
    name: "FastAPI",
    image: "/images/stack/fastapi.webp",
    tag: "API · Serving",
    usedIn: "Used in 1 project",
    what: "A Python framework for building *web APIs*, so other apps can *ask for data* over HTTP.",
    why: [
      { title: "Quick to build", text: "Typed endpoints in a few lines" },
      { title: "Automatic docs", text: "A test page for every endpoint" },
      { title: "Input checks", text: "Bad requests are rejected automatically" },
    ],
    pipeline: { nodes: ["Spark", "Postgres", "FastAPI", "Shop"], active: [2] },
    project: "Inventory Sync Engine",
    story:
      "The API serves stock levels and reorder suggestions, and returns a 503 if no data has arrived for 2 minutes, instead of a possibly wrong number. In a load test, 25 concurrent requests overflowed the connection pool. Since the fix, the API returns a 503 when the pool is full.",
    stat: { value: "2 min", label: "after this, it says “stale” instead of guessing" },
    links: [breakdown, code(INVENTORY)],
    orbit: ["postgres", "docker", "python"],
  },
  {
    id: "powerbi",
    name: "Power BI",
    image: "/images/power_bi.webp",
    tag: "BI · Dashboards",
    usedIn: "Used in 1 project",
    what: "Microsoft's tool for turning *tables* into *interactive dashboards* that business users can explore.",
    why: [
      { title: "Self-serve", text: "Managers filter and drill down themselves" },
      { title: "DAX measures", text: "Reusable business calculations" },
      { title: "Connects to anything", text: "SQL databases, files, cloud" },
    ],
    pipeline: { nodes: ["Sales CSV", "SQL cleaning", "PostgreSQL", "Power BI"], active: [3], note: "5 report pages: overview, sales, products, customers, transactions" },
    project: "Sales Analytics Dashboard",
    story:
      "I did the cleaning and aggregation for a quick-commerce sales dataset in SQL first, so the report only has to display results. It has five pages: overview, sales, products, customers and transactions.",
    stat: { value: "5", label: "report pages, SQL and .pbix in the repo" },
    links: [code(ZEPTO)],
    orbit: ["postgres", "sqlserver", "pandas"],
  },
];

export const toolById = (id: string) => tools.find((t) => t.id === id)!;
