import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

const SUBSCRIBERS_PATH = path.join(
  process.cwd(),
  "data",
  "newsletter-subscribers.json",
);

interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
  active: boolean;
}

async function readSubscribers(): Promise<Subscriber[]> {
  try {
    const fileContents = await fs.readFile(SUBSCRIBERS_PATH, "utf8");
    return JSON.parse(fileContents);
  } catch {
    return [];
  }
}

async function writeSubscribers(subscribers: Subscriber[]): Promise<void> {
  await fs.writeFile(
    SUBSCRIBERS_PATH,
    JSON.stringify(subscribers, null, 2),
    "utf8",
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const source =
      typeof body.source === "string" ? body.source.slice(0, 64) : "site";

    if (!email) {
      return NextResponse.json({ message: "Email is required" }, { status: 400 });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "Invalid email format" },
        { status: 400 },
      );
    }

    if (process.env.DATABASE_URL) {
      try {
        const { prisma } = await import("@/lib/db/prisma");
        await prisma.newsletterSubscriber.upsert({
          where: { email },
          create: { email, source },
          update: { source },
        });
        return NextResponse.json({
          message: "Successfully subscribed to newsletter!",
        });
      } catch (dbErr) {
        console.warn("Newsletter DB save failed, using file fallback:", dbErr);
      }
    }

    const subscribers = await readSubscribers();
    const existingSubscriber = subscribers.find((s) => s.email === email);
    if (existingSubscriber) {
      if (existingSubscriber.active) {
        return NextResponse.json(
          { message: "This email is already subscribed" },
          { status: 400 },
        );
      }
      existingSubscriber.active = true;
      existingSubscriber.subscribedAt = new Date().toISOString();
      await writeSubscribers(subscribers);
      return NextResponse.json({
        message: "Your subscription has been reactivated successfully!",
      });
    }

    const newSubscriber: Subscriber = {
      id: Date.now().toString(),
      email,
      subscribedAt: new Date().toISOString(),
      active: true,
    };
    subscribers.push(newSubscriber);
    await writeSubscribers(subscribers);

    return NextResponse.json({
      message: "Successfully subscribed to newsletter!",
    });
  } catch (error) {
    console.error("Error subscribing to newsletter:", error);
    return NextResponse.json(
      { message: "Failed to subscribe" },
      { status: 500 },
    );
  }
}
