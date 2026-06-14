import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const start = Date.now()

  try {
    const supabase = await createClient()
    const { error } = await supabase
      .from('profiles')
      .select('id')
      .limit(1)
      .single()

    const dbLatency = Date.now() - start
    const isDbHealthy = !error || error.code === 'PGRST116'

    return NextResponse.json(
      {
        status: isDbHealthy ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version ?? '1.0.0',
        environment: process.env.NODE_ENV,
        services: {
          database: {
            status: isDbHealthy ? 'up' : 'down',
            latency_ms: dbLatency,
          },
          api: {
            status: 'up',
          },
        },
        uptime: process.uptime(),
      },
      { status: isDbHealthy ? 200 : 503 }
    )
  } catch (err) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: 'Health check failed',
        services: {
          database: { status: 'down' },
          api: { status: 'up' },
        },
      },
      { status: 503 }
    )
  }
}