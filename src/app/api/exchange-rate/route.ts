import { NextResponse } from "next/server";

interface DOFResponse {
  messageCode: number;
  response: string;
  ListaIndicadores: Array<{
    codIndicador: number;
    codTipoIndicador: number;
    fecha: string;
    valor: string;
  }>;
  TotalIndicadores: number;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (!date) {
      return NextResponse.json(
        { error: "Date parameter is required" },
        { status: 400 }
      );
    }

    // Convert ISO date (YYYY-MM-DD) to DOF format (DD-MM-YYYY)
    const [year, month, day] = date.split("-");
    const dofFormattedDate = `${day}-${month}-${year}`;

    // Build DOF API URL
    const dofUrl = `https://sidofqa.segob.gob.mx/dof/sidof/indicadores/158/${dofFormattedDate}/${dofFormattedDate}`;

    console.log("🚀 ~ GET ~ dofUrl:", dofUrl);
    const response = await fetch(dofUrl);
    const data: DOFResponse = await response.json();
    console.log("🚀 ~ GET ~ data:", data);

    if (data.messageCode !== 200 || data.response !== "OK") {
      return NextResponse.json(
        { error: "Failed to get exchange rate from DOF", success: false },
        { status: 500 }
      );
    }

    if (!data.ListaIndicadores?.length) {
      return NextResponse.json({
        date,
        rate: null,
        success: false,
        error: "No exchange rate found for this date"
      });
    }

    return NextResponse.json({
      date,
      rate: parseFloat(data.ListaIndicadores[0].valor),
      success: true
    });
  } catch (error) {
    console.error("API error:", error);
    return NextResponse.json(
      { error: "Internal server error", success: false },
      { status: 500 }
    );
  }
}
