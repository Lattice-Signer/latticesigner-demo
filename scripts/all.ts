// Each step is a module that runs on import, in order.
await import("./01-setup.js");
await import("./02-deploy.js");
await import("./03-fund.js");
await import("./04-add-signer.js");
await import("./05-transfer.js");
