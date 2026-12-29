'use client';

import { useState } from 'react';

interface NodeInfo {
  id: string;
  name: string;
  category: string;
  icon: string;
  tagline: string;
  description: string;
  latency: string;
  pricing: string;
  codeSnippet: string;
}

const NODES: Record<string, NodeInfo> = {
  client: {
    id: 'client',
    name: 'Next.js 16 Web Client',
    category: 'FRONTEND',
    icon: '💻',
    tagline: 'Client Browser & Mobile Scanner App',
    description: 'Modern App Router interface rendering neo-brutalist components, handling local cache, and connecting to AWS edge infrastructure.',
    latency: '< 15ms TTFB',
    pricing: 'Static Vercel Edge / S3 + CloudFront',
    codeSnippet: `// Next.js Server Action / API fetch\nconst res = await fetch('/api/scanner/sync', {\n  method: 'POST',\n  headers: { 'Authorization': 'Bearer ' + sessionToken },\n  body: JSON.stringify({ eventId, ticketToken })\n});`,
  },
  edge: {
    id: 'edge',
    name: 'Amazon CloudFront & Route 53',
    category: 'EDGE & DNS',
    icon: '🌐',
    tagline: 'Global Content Delivery & Anycast DNS',
    description: 'Caches static assets worldwide, terminates TLS at the edge, and defends against DDoS attacks using AWS Shield Standard.',
    latency: '< 10ms Global Edge',
    pricing: '1 TB free tier monthly data transfer',
    codeSnippet: `// CloudFront Distribution Cache Policy\nconst cachePolicy = new cloudfront.CachePolicy(this, 'PassCachePolicy', {\n  defaultTtl: Duration.minutes(30),\n  enableAcceptEncodingGzip: true,\n  enableAcceptEncodingBrotli: true\n});`,
  },
  gateway: {
    id: 'gateway',
    name: 'Amazon API Gateway',
    category: 'API MANAGEMENT',
    icon: '🚪',
    tagline: 'HTTP & WebSocket Managed Entrypoint',
    description: 'Validates JWT tokens, controls rate limits, and routes student requests to appropriate compute functions with zero server management.',
    latency: '< 5ms Overhead',
    pricing: '$1.00 per million HTTP API calls',
    codeSnippet: `// API Gateway JWT Authorizer\nconst authorizer = new apigateway.HttpJwtAuthorizer('Auth0Authorizer', issuerUrl, {\n  jwtAudience: ['https://awsbuilderlayyah.vercel.app']\n});`,
  },
  compute: {
    id: 'compute',
    name: 'AWS Lambda (Node.js 22)',
    category: 'SERVERLESS COMPUTE',
    icon: '⚡',
    tagline: 'Event-Driven Autoscaling Functions',
    description: 'Runs backend business logic on demand, automatically scales from 0 to 10,000 concurrent executions, and bills only for active execution milliseconds.',
    latency: 'Sub-millisecond compute',
    pricing: '1 Million free requests every month',
    codeSnippet: `// AWS Lambda Handler in TypeScript\nexport const handler = async (event: APIGatewayProxyEvent) => {\n  const { eventId, ticketToken } = JSON.parse(event.body || '{}');\n  // Process attendance with zero server overhead\n  return { statusCode: 200, body: JSON.stringify({ verified: true }) };\n};`,
  },
  storage: {
    id: 'storage',
    name: 'Amazon DynamoDB & S3',
    category: 'DATA & STORAGE',
    icon: '🗄️',
    tagline: 'Single-Digit Millisecond NoSQL & Object Store',
    description: 'Stores student passports, ticket tokens, and attendance transactions with ACID isolation, sub-10ms response times, and 99.999999999% durability.',
    latency: '< 8ms Read/Write',
    pricing: '25 GB Always Free tier storage',
    codeSnippet: `// DynamoDB PutItem with Condition Expression\nawait dynamoClient.send(new PutItemCommand({\n  TableName: 'AttendanceRecords',\n  Item: marshall({ transactionUuid, eventId, scannedAt }),\n  ConditionExpression: 'attribute_not_exists(transactionUuid)'\n}));`,
  },
};

export default function ArchitectureSandbox() {
  const [activeNode, setActiveNode] = useState<string>('compute');
  const [pulseActive, setPulseActive] = useState<boolean>(true);

  const node = NODES[activeNode] || NODES.compute;

  return (
    <section className="border-t-3 border-black bg-[#13132B] text-white py-16 md:py-24 relative overflow-hidden">
      {/* Background Blueprint Grid */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="max-w-7xl mx-auto px-5 md:px-10 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 bg-[#F1671D] inline-block animate-pulse" />
              <span className="font-mono text-xs font-bold tracking-widest text-[#F1671D] uppercase">
                INTERACTIVE CLOUD LAB
              </span>
            </div>
            <h2 className="font-heading font-black text-3xl md:text-5xl text-white tracking-tight uppercase">
              HOW AWS BUILDS IT
            </h2>
            <p className="text-gray-400 text-sm md:text-base max-w-xl mt-2">
              Tap any layer in the architecture diagram below to inspect the services powering the AWS Chapter and learn how each component functions in production.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white/5 border border-white/10 px-4 py-2 shrink-0">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-ping" />
            <span className="text-xs font-mono font-bold text-gray-300">
              SIMULATOR ENGINE: ONLINE
            </span>
          </div>
        </div>

        {/* Blueprint Visual Diagram */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4 mb-8">
          {Object.values(NODES).map((item) => {
            const isSelected = activeNode === item.id;
            return (
              <div
                key={item.id}
                onClick={() => {
                  setActiveNode(item.id);
                  setPulseActive(true);
                }}
                className={`p-4 md:p-5 border-3 cursor-pointer transition-all relative ${
                  isSelected
                    ? 'border-[#F1671D] bg-[#1C1C35] shadow-[4px_4px_0px_#F1671D] -translate-y-1'
                    : 'border-white/20 bg-[#151522] hover:border-white/50 hover:bg-[#1a1a2e]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{item.icon}</span>
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 border font-bold uppercase ${
                      isSelected
                        ? 'bg-[#F1671D] text-white border-white'
                        : 'bg-white/10 text-gray-400 border-white/20'
                    }`}
                  >
                    {item.category}
                  </span>
                </div>

                <div className="font-heading font-black text-sm text-white leading-tight">
                  {item.name}
                </div>
                <div className="text-[11px] text-gray-400 font-mono mt-1 truncate">
                  {item.tagline}
                </div>

                {isSelected && (
                  <div className="mt-3 pt-2 border-t border-[#F1671D]/40 text-[10px] font-mono text-[#F1671D] font-bold flex items-center gap-1">
                    <span>●</span> INSPECTING LAYER
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Live Inspector Panel */}
        <div className="border-3 border-black bg-[#151522] shadow-[6px_6px_0px_#F1671D] p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Info */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{node.icon}</span>
                <div>
                  <span className="text-[10px] font-mono font-bold tracking-widest text-[#F1671D] uppercase">
                    AWS ARCHITECTURE LAYER: {node.category}
                  </span>
                  <h3 className="font-heading font-black text-2xl text-white tracking-tight">
                    {node.name}
                  </h3>
                </div>
              </div>

              <p className="text-gray-300 text-sm leading-relaxed">
                {node.description}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-white/5 border border-white/10">
                  <div className="text-[10px] font-mono text-gray-400 uppercase">
                    ESTIMATED LATENCY
                  </div>
                  <div className="font-mono font-bold text-sm text-[#4AA3EC] mt-0.5">
                    {node.latency}
                  </div>
                </div>
                <div className="p-3 bg-white/5 border border-white/10">
                  <div className="text-[10px] font-mono text-gray-400 uppercase">
                    PRICING STRUCTURE
                  </div>
                  <div className="font-mono font-bold text-sm text-green-400 mt-0.5 truncate">
                    {node.pricing}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Code Sample */}
            <div className="lg:col-span-6">
              <div className="border-2 border-black bg-[#0D0D14] p-4 font-mono text-xs overflow-x-auto shadow-inner">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10 text-gray-400 text-[10px]">
                  <span>CODE EXAMPLE // AWS SDK v3</span>
                  <span className="text-[#F1671D]">TypeScript</span>
                </div>
                <pre className="text-gray-300 leading-relaxed overflow-x-auto font-mono text-[11px]">
                  {node.codeSnippet}
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
