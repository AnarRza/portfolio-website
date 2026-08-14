import "dotenv/config";
import { prisma } from "../lib/db/prisma";
import { serviceIcons, ServiceIconKey } from "../lib/icons/service-icons";

const ICON_MAP: Record<number, string> = {
  // Strategy
  0: "LuTarget",
  1: "LuTarget", // Actually it's "Strategiya və Məsləhət" -> "LuTarget" might be good
  // Audit
  2: "LuChartLine",
  // Brand
  3: "LuGem",
  // Team
  4: "LuUsers",
  // PR
  5: "LuMessageSquare",
  // Market Research
  6: "LuSearch",
  // Digital
  7: "LuMonitorSmartphone",
  // Training
  8: "LuGraduationCap",
};

const ID_ICON_MAP: Record<string, string> = {
  "1": "LuTarget",
  "2": "LuChartLine",
  "3": "LuGem",
  "4": "LuUsers",
  "5": "LuMessageSquare",
  "id_6xqcwqx83": "LuSearch",
  "id_lmt5ipzpm": "LuMonitorSmartphone",
  "id_599xozmax": "LuGraduationCap",
};

async function main() {
  const services = await prisma.service.findMany();
  
  if (services.length === 0) {
    console.log("No services found in DB. Skipping v2 migration.");
    return;
  }

  let updatedCount = 0;
  let unmappedCount = 0;

  for (const s of services) {
    let newIcon = "";
    
    const mapById = ID_ICON_MAP[s.id];
    if (mapById && mapById in serviceIcons) {
      newIcon = mapById;
    } else {
      const mapByOrder = ICON_MAP[s.order];
      if (mapByOrder && mapByOrder in serviceIcons) {
        newIcon = mapByOrder;
      }
    }

    if (!newIcon) {
      console.warn(`[WARN] No mapped icon found for Service ID: ${s.id} (Order: ${s.order}, Title: ${s.titleAz})`);
      unmappedCount++;
      continue;
    }

    let dataToUpdate: any = {};
    if (s.iconKey === "LuCheckCircle") {
      dataToUpdate.iconKey = newIcon;
    }

    if (s.titleAz.toLowerCase().includes("marketinq strategiyasının hazırlanması")) {
      if (s.emphasis === "standard") {
        dataToUpdate.emphasis = "featured";
        dataToUpdate.isFeatured = true;
        
        if (!s.metricValue) {
          dataToUpdate.metricValue = "+127%";
          dataToUpdate.metricLabelAz = "orta müştəri trafiki artımı";
        }
      }
    }

    if (Object.keys(dataToUpdate).length > 0) {
      await prisma.service.update({
        where: { id: s.id },
        data: dataToUpdate,
      });
      updatedCount++;
    }
  }

  console.log(`Migration v2 completed. Updated: ${updatedCount}, Unmapped: ${unmappedCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
