import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ticketId = searchParams.get('ticket_id');

    if (!ticketId) {
      return NextResponse.json(
        { success: false, message: 'Missing ticket_id parameter' },
        { status: 400 }
      );
    }

    // Call your n8n webhook (server-side)
    const n8nUrl = process.env.N8N_WEBHOOK_URL_QUERY || 'http://localhost:5678/webhook/support-ticket-query';
    
    const response = await fetch(`${n8nUrl}?ticket_id=${ticketId}`);
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Server error' },
      { status: 500 }
    );
  }
}