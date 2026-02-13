import { NextResponse } from 'next/server';

const NOTION_API_KEY = process.env.NOTION_API_KEY;
const NOTION_DATABASE_ID = process.env.NOTION_DATABASE_ID || '3050571b-d430-8164-9ac3-fc59e6ecbba6';

interface NotionPage {
  id: string;
  properties: {
    Name?: { title: Array<{ plain_text: string }> };
    Status?: { status: { name: string } };
    Priority?: { select: { name: string } };
    'Due Date'?: { date: { start: string } };
    Tags?: { multi_select: Array<{ name: string }> };
  };
}

interface Task {
  id: string;
  title: string;
  status: string;
  priority?: string;
  dueDate?: string;
  tags?: string[];
}

export async function GET() {
  if (!NOTION_API_KEY) {
    return NextResponse.json({ tasks: [], error: 'Notion API key not configured' });
  }

  try {
    const response = await fetch(
      `https://api.notion.com/v1/databases/${NOTION_DATABASE_ID}/query`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${NOTION_API_KEY}`,
          'Notion-Version': '2022-06-28',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          page_size: 100,
          sorts: [
            { property: 'Status', direction: 'ascending' },
            { property: 'Priority', direction: 'descending' },
          ],
        }),
        next: { revalidate: 60 }, // Cache for 1 minute
      }
    );

    if (!response.ok) {
      const error = await response.text();
      console.error('Notion API error:', error);
      return NextResponse.json({ tasks: [], error: 'Failed to fetch from Notion' });
    }

    const data = await response.json();
    
    const tasks: Task[] = data.results.map((page: NotionPage) => ({
      id: page.id,
      title: page.properties.Name?.title?.[0]?.plain_text || 'Untitled',
      status: page.properties.Status?.status?.name || 'To Do',
      priority: page.properties.Priority?.select?.name,
      dueDate: page.properties['Due Date']?.date?.start,
      tags: page.properties.Tags?.multi_select?.map((t: { name: string }) => t.name) || [],
    }));

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error('Error fetching tasks:', error);
    return NextResponse.json({ tasks: [], error: 'Failed to fetch tasks' });
  }
}
