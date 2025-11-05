/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TicketPrint } from "@/components/TicketPrintA";
import QRCode from "qrcode";

type Category = "GUEST" | "SPEAKER" | "MEMBER" | "NON-MEMBER";

const EVENT = {
  name: "BREAKFAST SEMINAR",
  dateText: "6 November 2025",
  timeText: "8:00am - 12:30pm",
  regText: "Registration opens at 8:00am",
};

export default function Home() {
  const [category, setCategory] = React.useState<Category>("GUEST");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [company, setCompany] = React.useState("");
  const [qr, setQr] = React.useState<string>("");
  const ticketRef = React.useRef<HTMLDivElement>(null);
  const printRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const payload = {
      event: EVENT.name,
      date: EVENT.dateText,
      time: EVENT.timeText,
      category,
      name,
      email,
      company,
      ts: Date.now(),
    };
    const text = JSON.stringify(payload);
    QRCode.toDataURL(text, {
      width: 240,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" },
      errorCorrectionLevel: "M",
    })
      .then(setQr)
      .catch(() => setQr(""));
  }, [category, name, email, company]);

  function onPrint() {
    if (typeof window !== "undefined") window.print();
  }

  async function onDownloadPdf() {
    if (!printRef.current) return;
    // Ensure webfonts are loaded to avoid text reflow/overlap during capture
    if (typeof document !== "undefined" && (document as any).fonts?.ready) {
      try {
        await (document as any).fonts.ready;
      } catch {
        // ignore
      }
    }
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import("html2canvas-pro"),
      import("jspdf") as unknown as Promise<{
        jsPDF: typeof import("jspdf").jsPDF;
      }>,
    ]);

    // Make the element visible for capture but move it off-screen
    const element = printRef.current;
    const originalStyle = {
      opacity: element.style.opacity,
      position: element.style.position,
      left: element.style.left,
      top: element.style.top,
    };

    element.style.opacity = "1";
    element.style.position = "absolute";
    element.style.left = "-9999px";
    element.style.top = "0";

    // Force capture-safe colors while rendering to canvas
    element.classList.add("capture-colors");
    let canvas: HTMLCanvasElement;
    try {
      const scaleFactor = 3; // increase for higher resolution rendering
      canvas = await html2canvas(element, {
        backgroundColor: "#ffffff",
        scale: scaleFactor,
        useCORS: true,
        logging: false,
      });
    } finally {
      element.classList.remove("capture-colors");
      // Restore original styles
      element.style.opacity = originalStyle.opacity;
      element.style.position = originalStyle.position;
      element.style.left = originalStyle.left;
      element.style.top = originalStyle.top;
    }
    const imgData = canvas.toDataURL("image/png");
    const pxW = canvas.width;
    const pxH = canvas.height;

    // Convert px to mm assuming 96 DPI
    const mmPerPx = 0.264583;
    const imgMmW = pxW * mmPerPx;
    const imgMmH = pxH * mmPerPx;

    // Create an A4 PDF (portrait) and center the ticket with margins
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 15; // mm
    const maxW = pageW - margin * 2;
    const maxH = pageH - margin * 2;
    const fit = Math.min(maxW / imgMmW, maxH / imgMmH);
    const drawW = imgMmW * fit;
    const drawH = imgMmH * fit;
    const x = (pageW - drawW) / 2;
    const y = (pageH - drawH) / 2;
    pdf.addImage(imgData, "PNG", x, y, drawW, drawH);
    pdf.save(`${name || "ticket"}.pdf`);
  }

  return (
    <div className="flex min-h-screen w-full items-start justify-center bg-background font-sans">
      <main className="grid w-full max-w-6xl grid-cols-1 gap-8 p-6 md:grid-cols-2 md:p-10">
        <section className="space-y-6 print-hide">
          <header className="flex items-center gap-3">
            <Image
              src="/zpde-logo.webp"
              alt="PDAZ logo"
              width={60}
              height={60}
            />
            <div>
              <div className="text-sm text-muted-foreground">
                Ticket Generator
              </div>
              <h1 className="text-xl font-semibold tracking-tight">
                PDAZ {EVENT.name}
              </h1>
            </div>
          </header>

          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="category">Ticket Category</Label>
              <Select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                <option value="GUEST">GUEST</option>
                <option value="SPEAKER">SPEAKER</option>
                <option value="MEMBER">MEMBER</option>
                <option value="NON-MEMBER">NON-MEMBER</option>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="company">Company (optional)</Label>
              <Input
                id="company"
                placeholder="Company name"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button onClick={onPrint}>Print Ticket</Button>
              <Button
                onClick={onDownloadPdf}
                className="bg-secondary text-secondary-foreground hover:bg-secondary/90"
              >
                Download PDF
              </Button>
            </div>
          </div>
        </section>

        <section>
          <Card
            ref={ticketRef}
            className="print-area mx-auto w-full max-w-md bg-white"
          >
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Image
                    src="/zpde-logo.webp"
                    alt="PDAZ logo"
                    width={60}
                    height={60}
                  />
                  <div className="text-sm font-medium">PDAZ</div>
                </div>
                <div className="rounded-md border px-2 py-1 text-xs font-semibold">
                  {category}
                </div>
              </div>
              <CardTitle className="mt-4 text-center text-2xl">
                {EVENT.name}
              </CardTitle>
              <div className="text-center text-sm text-muted-foreground">
                <div>{EVENT.dateText}</div>
                <div>{EVENT.timeText}</div>
                <div>{EVENT.regText}</div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qr}
                    alt="Ticket QR code"
                    className="h-48 w-48 rounded bg-white p-2 shadow"
                  />
                ) : (
                  <div className="h-48 w-48 animate-pulse rounded bg-muted" />
                )}
              </div>
              <div className="space-y-1">
                <div className="text-xs uppercase text-muted-foreground">
                  Present this ticket at the Registration desk.
                </div>
                <div className="grid gap-1 text-sm">
                  <div>
                    <span className="font-medium">Name:</span> {name || "�"}
                  </div>
                  <div>
                    <span className="font-medium">Email:</span> {email || "�"}
                  </div>
                  <div>
                    <span className="font-medium">Company:</span>{" "}
                    {company || "�"}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Hidden print-ready ticket for PDF generation */}
        <div
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            opacity: 0,
            pointerEvents: "none",
          }}
          ref={printRef}
        >
          <TicketPrint
            category={category}
            name={name}
            email={email}
            company={company}
            qrCode={qr}
            event={EVENT}
          />
        </div>
      </main>
    </div>
  );
}
