"use client";

import { useState } from "react";
import { contactFAQs } from "@/lib/validation";

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
        Tez-tez verilən suallar
      </h2>
      <div className="space-y-3">
        {contactFAQs.map((faq, index) => (
          <div
            key={index}
            className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm"
          >
            <button
              className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 font-semibold text-gray-900 dark:text-white hover:text-primary transition-colors"
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              aria-expanded={openIndex === index}
            >
              <span>{faq.question}</span>
              <span className={`flex-shrink-0 text-xl transition-transform duration-200 ${openIndex === index ? "rotate-45" : ""}`}>+</span>
            </button>
            {openIndex === index && (
              <div className="px-6 pb-5 text-gray-600 dark:text-gray-300 leading-relaxed">
                {faq.answer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
