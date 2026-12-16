export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // Node >=15 exits with status 1 on any unhandled rejection / uncaught exception (e.g. a Playwright or
  // PayPal call that fails in a fire-and-forget path). Log and keep serving instead of crashing the instance.
  process.on("unhandledRejection", (reason) => console.error("[unhandledRejection]", reason));
  process.on("uncaughtException", (err) => console.error("[uncaughtException]", err));

  if (process.env.SETTLE_DISABLE_TICK === "1") return;
  const { tick } = await import("./lib/tick");
  const run = async () => {
    try {
      await tick();
    } catch (e) {
      console.error("[tick]", e);
    }
  };
  const first = setTimeout(run, 10_000);
  const timer = setInterval(run, 60_000);
  process.once("SIGTERM", () => {
    clearTimeout(first);
    clearInterval(timer);
  });
}
