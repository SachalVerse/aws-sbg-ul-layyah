'use client';

import { useState } from 'react';
import Link from 'next/link';

interface PathItem {
  id: string;
  num: string;
  title: string;
  icon: string;
  shortDesc: string;
  fullDesc: string;
  services: string[];
  project: string;
  cert: string;
}

const paths: PathItem[] = [
  {
    id: 'arch',
    num: '01',
    icon: '☁️',
    title: 'CLOUD ARCHITECT',
    shortDesc: 'Design high-availability, fault-tolerant cloud infrastructures and multi-tier systems.',
    fullDesc: 'Learn the architectural principles that power millions of web applications worldwide. Master virtual networking, compute autoscaling, distributed storage, and zero-trust IAM security.',
    services: ['Amazon EC2', 'Amazon S3', 'Amazon VPC', 'Amazon RDS', 'AWS IAM'],
    project: 'Production Multi-Tier E-Commerce Cloud Stack with Auto-Recovery',
    cert: 'AWS Certified Solutions Architect – Associate',
  },
  {
    id: 'devops',
    num: '02',
    icon: '⚡',
    title: 'DEVOPS & INFRASTRUCTURE',
    shortDesc: 'Automate build pipelines, container orchestration, and Infrastructure as Code.',
    fullDesc: 'Stop manual clicking in cloud consoles. Master declarative cloud provisioning with Terraform and CloudFormation, continuous delivery pipelines, and containerization with Docker and ECS.',
    services: ['AWS CodePipeline', 'Amazon ECS', 'Docker', 'AWS CloudFormation', 'CloudWatch'],
    project: 'Zero-Downtime Blue/Green Deployment Pipeline with Automated Canary Tests',
    cert: 'AWS Certified DevOps Engineer / SysOps Administrator',
  },
  {
    id: 'serverless-ai',
    num: '03',
    icon: '🤖',
    title: 'SERVERLESS & GENERATIVE AI',
    shortDesc: 'Build event-driven microservices, RAG pipelines, and intelligent AI apps.',
    fullDesc: 'Write code without managing servers. Combine AWS Lambda, Amazon Bedrock, DynamoDB, and EventBridge to build lightning-fast generative AI agents and serverless microservices with pay-per-use economics.',
    services: ['AWS Lambda', 'Amazon DynamoDB', 'Amazon Bedrock', 'Amazon API Gateway', 'EventBridge'],
    project: 'Intelligent Campus Question-Answering Agent powered by Bedrock & Vector Search',
    cert: 'AWS Certified AI Practitioner / Developer Associate',
  },
];

export default function ChooseYourPath() {
  const [activePath, setActivePath] = useState<string>('arch');

  return (
    <section className="path-section border-t-3 border-black bg-[#F5F3EF] py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <div className="path-layout grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Sticky Left Intro Column */}
          <div className="lg:col-span-5 path-intro lg:sticky lg:top-24 space-y-6">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-[#F1671D] inline-block" />
              <span className="font-mono text-xs font-bold tracking-widest text-[#F1671D] uppercase">
                TRIPLE TRACK ACCELERATOR
              </span>
            </div>

            <h2 className="font-heading font-black text-3xl md:text-5xl text-[#15151A] tracking-tight uppercase leading-[1.05]">
              CHOOSE
              <br />
              YOUR PATH
            </h2>

            <p className="text-sm md:text-base text-gray-700 leading-relaxed max-w-md">
              Whether you aspire to design resilient global architectures, automate enterprise pipelines, or train generative AI agents, the AWS Builders Chapter provides curated mentorship, sandbox access, and certification guidance.
            </p>

            <div className="pt-2">
              <Link
                href="/learning-hub"
                className="inline-block py-3.5 px-6 bg-[#15151A] hover:bg-[#F1671D] text-white font-black text-xs uppercase tracking-wider border-2 border-black shadow-[4px_4px_0px_#15151A] hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
              >
                EXPLORE LEARNING HUB →
              </Link>
            </div>
          </div>

          {/* Right Stacked Path List */}
          <div className="lg:col-span-7 path-list border-t-3 border-black">
            {paths.map((p) => {
              const isSelected = activePath === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => setActivePath(p.id)}
                  className={`path-item p-6 md:p-8 border-b-3 border-black bg-white transition-all cursor-pointer relative ${
                    isSelected ? 'bg-amber-50/40 shadow-[inset_4px_0_0_#F1671D]' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 md:gap-6">
                      <div className="text-2xl md:text-3xl font-mono font-black text-[#F1671D] shrink-0">
                        {p.num}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xl">{p.icon}</span>
                          <h3 className="font-heading font-black text-xl md:text-2xl text-[#15151A] tracking-tight">
                            {p.title}
                          </h3>
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed pt-1">
                          {p.shortDesc}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="w-8 h-8 rounded-full border-2 border-black flex items-center justify-center font-bold text-sm shrink-0 bg-white hover:bg-[#F1671D] hover:text-white transition-colors"
                      aria-label="Toggle path view"
                    >
                      {isSelected ? '−' : '+'}
                    </button>
                  </div>

                  {/* Expanded Curriculum & Project Drawer */}
                  {isSelected && (
                    <div className="mt-6 pt-6 border-t-2 border-dashed border-gray-300 space-y-4 animate-fade-in text-xs">
                      <p className="text-gray-700 leading-relaxed">
                        {p.fullDesc}
                      </p>

                      <div className="space-y-1.5">
                        <div className="font-mono font-bold text-gray-500 uppercase tracking-wider text-[10px]">
                          CORE AWS SERVICES MASTERED:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {p.services.map((svc) => (
                            <span
                              key={svc}
                              className="px-2.5 py-1 bg-[#13132B] text-white font-mono text-[11px] font-bold border border-black shadow-[2px_2px_0px_#F1671D]"
                            >
                              {svc}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                        <div className="p-3 bg-[#F5F3EF] border border-black">
                          <div className="text-[10px] font-mono text-[#F1671D] font-black uppercase">
                            FLAGSHIP CAPSTONE PROJECT:
                          </div>
                          <div className="font-bold text-gray-900 mt-0.5">{p.project}</div>
                        </div>
                        <div className="p-3 bg-[#F5F3EF] border border-black">
                          <div className="text-[10px] font-mono text-[#4AA3EC] font-black uppercase">
                            TARGETED AWS CERTIFICATION:
                          </div>
                          <div className="font-bold text-gray-900 mt-0.5">{p.cert}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
