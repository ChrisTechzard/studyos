import { expect, test, type BrowserContext, type Page } from "@playwright/test";

type Credentials = {
  readonly email: string;
  readonly password: string;
};

function credentialsFor(label: "OWNER" | "JOINER" | "ADMIN"): Credentials | null {
  const email = process.env[`STUDYOS_E2E_${label}_EMAIL`];
  const password = process.env[`STUDYOS_E2E_${label}_PASSWORD`];
  return email && password ? { email, password } : null;
}

function required(credentials: Credentials | null): Credentials {
  if (credentials === null) throw new Error("Missing Playwright E2E credentials");
  return credentials;
}

const ownerCredentials = credentialsFor("OWNER");
const joinerCredentials = credentialsFor("JOINER");
const adminCredentials = credentialsFor("ADMIN");
const credentialsHint =
  "Set STUDYOS_E2E_OWNER_EMAIL/PASSWORD and STUDYOS_E2E_JOINER_EMAIL/PASSWORD";

function uniqueSuffix(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

async function signIn(page: Page, credentials: Credentials): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(credentials.email);
  await page.getByLabel("Password").fill(credentials.password);
  await page.locator("form button[type=submit]").click();
  await expect(page).toHaveURL(/\/$/);
}

async function finishActiveSessionIfPresent(page: Page): Promise<void> {
  const finishButton = page.getByRole("button", { name: "Finish session" });

  if ((await finishButton.count()) > 0) {
    await finishButton.click();
    await expect(page.getByLabel("What are you working on?")).toBeVisible();
  }
}

test("unauthenticated visitor is redirected to sign in", async ({ page }) => {
  await page.goto("/settings");

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Your academic home" })).toBeVisible();
});

test.describe("authenticated owner", () => {
  test.skip(ownerCredentials === null, credentialsHint);

  test("owner can sign in and reach the app shell", async ({ page }) => {
    await signIn(page, required(ownerCredentials));

    await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Settings" })).toBeVisible();
  });

  test("owner can create/complete a task and record a focus session", async ({ page }) => {
    await signIn(page, required(ownerCredentials));
    await page.goto("/study");
    await expect(page.getByRole("heading", { name: "Focus, plan, and make progress" })).toBeVisible();

    const suffix = uniqueSuffix();
    const taskTitle = `E2E task ${suffix}`;
    await page.getByLabel("Title").first().fill(taskTitle);
    await page.getByRole("button", { name: "Add task" }).click();
    await expect(page.getByText("Task added to today's plan.")).toBeVisible();

    const taskItem = page.locator("li").filter({ hasText: taskTitle });
    await expect(taskItem).toBeVisible();
    await taskItem.getByRole("button", { name: "Mark done" }).click();
    await expect(taskItem.getByText("Done", { exact: true })).toBeVisible();

    await finishActiveSessionIfPresent(page);
    const sessionTitle = `E2E focus ${suffix}`;
    await page.getByLabel("What are you working on?").fill(sessionTitle);
    await page.getByRole("button", { name: "Start focus" }).click();
    await expect(page.getByText("Session in progress")).toBeVisible();
    await expect(page.getByText(sessionTitle)).toBeVisible();

    await page.getByRole("button", { name: "Finish session" }).click();
    await expect(page.getByLabel("What are you working on?")).toBeVisible();
  });

  test("owner can set a dark theme that survives a reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await signIn(page, required(ownerCredentials));
    await page.goto("/settings");
    await expect(page.getByRole("heading", { name: "Appearance" })).toBeVisible();

    await page.getByRole("button", { name: /Dark/ }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);

    await page.getByRole("button", { name: /System/ }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("saved music preferences hydrate without a mismatch", async ({ page }) => {
    await signIn(page, required(ownerCredentials));
    await page.goto("/settings");
    await page.addInitScript(() => {
      localStorage.setItem("studyos-music", JSON.stringify({
        version: 3,
        enabled: false,
        volume: 0.35,
        trackIndex: 1,
      }));
    });

    const hydrationErrors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error" && /hydrat/i.test(message.text())) {
        hydrationErrors.push(message.text());
      }
    });
    page.on("pageerror", (error) => {
      if (/hydrat/i.test(String(error))) hydrationErrors.push(String(error));
    });

    await page.reload();
    await expect(page.locator("audio")).toHaveAttribute("src", /Touching%20Story/);
    await page.waitForTimeout(500);
    expect(hydrationErrors).toEqual([]);
  });

  test("owner can play and stop the default calm track", async ({ page }) => {
    await signIn(page, required(ownerCredentials));
    await page.goto("/settings");
    await page.getByRole("button", { name: "Open study music player" }).click();

    await expect(page.getByText("Study Music", { exact: true })).toBeVisible();
    await expect(page.getByText("Calm Horizon").first()).toBeVisible();
    await page.getByRole("button", { name: "Play music" }).click();

    const audio = page.locator("audio");
    await expect.poll(
      () => audio.evaluate((element) => (element as HTMLAudioElement).currentTime),
      { timeout: 20_000, intervals: [500] },
    ).toBeGreaterThan(0.5);

    const playback = await audio.evaluate((element) => {
      const player = element as HTMLAudioElement;
      return {
        paused: player.paused,
        readyState: player.readyState,
        error: player.error?.code ?? null,
      };
    });
    expect(playback).toMatchObject({ paused: false, readyState: 4, error: null });

    await page.getByRole("button", { name: "Turn off" }).click();
    await expect.poll(
      () => audio.evaluate((element) => {
        const player = element as HTMLAudioElement;
        return player.paused && player.currentTime === 0;
      }),
    ).toBe(true);
  });
});

test.describe("admin access", () => {
  test.skip(joinerCredentials === null, credentialsHint);

  test("a non-operator gets a 404 from the admin console", async ({ page }) => {
    await signIn(page, required(joinerCredentials));

    const response = await page.goto("/admin");

    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Platform overview" })).toHaveCount(0);
  });
});

test.describe("admin console", () => {
  test.skip(
    adminCredentials === null,
    "Set STUDYOS_E2E_ADMIN_EMAIL/PASSWORD and run the app with STUDYOS_ADMIN_EMAILS",
  );

  test("an allowlisted operator can inspect the admin surfaces", async ({ page }) => {
    await signIn(page, required(adminCredentials));
    await page.goto("/admin");

    await expect(page.getByRole("heading", { name: "Platform overview" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Admin" })).toBeVisible();

    await page.getByRole("link", { name: "Users" }).click();
    await expect(page.getByRole("heading", { name: "Support lookup" })).toBeVisible();

    await page.getByRole("link", { name: "Groups" }).click();
    await expect(page.getByRole("heading", { name: "Community moderation" })).toBeVisible();

    await page.getByRole("link", { name: "Content" }).click();
    await expect(page.getByRole("heading", { name: "Music and motivation" })).toBeVisible();
    await expect(page.getByText("Study music", { exact: true }).first()).toBeVisible();
  });
});

test.describe("group journey", () => {
  test.skip(ownerCredentials === null || joinerCredentials === null, credentialsHint);

  test("owner creates a group and a second user joins with the invite code", async ({ browser }) => {
    const ownerContext = await browser.newContext();
    let joinerContext: BrowserContext | undefined;

    try {
      const ownerPage = await ownerContext.newPage();
      await signIn(ownerPage, required(ownerCredentials));
      await ownerPage.goto("/groups");

      const suffix = uniqueSuffix();
      const groupName = `E2E Group ${suffix}`;
      const handle = `e2e-group-${suffix}`;
      await ownerPage.getByLabel("Group name").fill(groupName);
      await ownerPage.getByLabel("Handle").fill(handle);
      await ownerPage.getByRole("button", { name: "Create group" }).click();

      const feedback = ownerPage.getByText(/Group created\. Invite code: [A-Z0-9]{12}/);
      await expect(feedback).toBeVisible();
      const inviteCode = (await feedback.textContent())?.match(/Invite code: ([A-Z0-9]{12})/)?.[1];
      if (inviteCode === undefined) throw new Error("Group creation did not return an invite code");

      await ownerPage.goto(`/groups/${handle}`);
      await expect(ownerPage.getByRole("heading", { name: groupName })).toBeVisible();

      joinerContext = await browser.newContext();
      const joinerPage = await joinerContext.newPage();
      await signIn(joinerPage, required(joinerCredentials));
      await joinerPage.goto("/groups");
      await joinerPage.getByLabel("Invite code").fill(inviteCode);
      await joinerPage.getByRole("button", { name: "Join group" }).click();
      await expect(joinerPage.getByText(`Joined ${groupName}.`)).toBeVisible();

      await joinerPage.goto(`/groups/${handle}`);
      await expect(joinerPage.getByRole("heading", { name: groupName })).toBeVisible();
    } finally {
      await joinerContext?.close();
      await ownerContext.close();
    }
  });
});
