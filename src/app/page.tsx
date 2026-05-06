import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Zap, Layers, ArrowRight, CheckCircle } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">SaaS Pro</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/register">
              <Button>Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 sm:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            Production-Ready{" "}
            <span className="text-primary">SaaS Boilerplate</span>
          </h1>
          <p className="mt-6 text-lg text-muted-foreground">
            Build and scale your SaaS business faster with our secure, multi-tenant
            boilerplate. Includes authentication, RBAC, audit logs, and more.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button size="lg" className="gap-2">
                Start Building <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold">Everything You Need</h2>
          <p className="mt-4 text-muted-foreground">
            Built with security and scalability in mind
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <Shield className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Enterprise Security</CardTitle>
              <CardDescription>
                OWASP Top 10 protection, rate limiting, secure authentication, and audit logs
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Zap className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Lightning Fast</CardTitle>
              <CardDescription>
                Built on Next.js 14 with App Router for optimal performance
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Layers className="h-10 w-10 text-primary mb-2" />
              <CardTitle>Multi-Tenant Ready</CardTitle>
              <CardDescription>
                Full multi-tenant architecture with organization management
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="container py-24 bg-secondary/30 rounded-3xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold">Simple Pricing</h2>
          <p className="mt-4 text-muted-foreground">
            Choose the plan that fits your needs
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          <PricingCard
            name="Starter"
            price="$0"
            description="Perfect for side projects"
            features={["1 Tenant", "Up to 3 Users", "Basic Features", "Community Support"]}
          />
          <PricingCard
            name="Pro"
            price="$29"
            description="For growing businesses"
            features={["Unlimited Tenants", "Up to 20 Users", "All Features", "Priority Support", "API Access"]}
            popular
          />
          <PricingCard
            name="Enterprise"
            price="$99"
            description="For large organizations"
            features={["Everything in Pro", "Unlimited Users", "Custom Integrations", "Dedicated Support", "SLA"]}
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
          <p className="mt-4 text-muted-foreground">
            Start building your SaaS today with our production-ready boilerplate
          </p>
          <div className="mt-8">
            <Link href="/auth/register">
              <Button size="lg">Create Free Account</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-primary" />
              <span className="font-semibold">SaaS Pro</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 SaaS Pro. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PricingCard({
  name,
  price,
  description,
  features,
  popular,
}: {
  name: string;
  price: string;
  description: string;
  features: string[];
  popular?: boolean;
}) {
  return (
    <Card className={popular ? "border-primary shadow-lg" : ""}>
      <CardHeader>
        {popular && (
          <div className="text-xs font-semibold text-primary mb-2">MOST POPULAR</div>
        )}
        <CardTitle>{name}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <span className="text-4xl font-bold">{price}</span>
          <span className="text-muted-foreground">/month</span>
        </div>
        <ul className="space-y-3">
          {features.map((feature, i) => (
            <li key={i} className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-sm">{feature}</span>
            </li>
          ))}
        </ul>
        <Button className="w-full mt-6" variant={popular ? "default" : "outline"}>
          Get Started
        </Button>
      </CardContent>
    </Card>
  );
}
