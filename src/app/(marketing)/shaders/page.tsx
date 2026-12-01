import type { Metadata } from "next"
import { Suspense } from "react"

import { ShadersWorkspace } from "@/components/shaders/ShadersWorkspace"
import { AspectRatio } from "@/components/ui/AspectRatio"
import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Container } from "@/components/ui/Container"
import { Skeleton } from "@/components/ui/Skeleton"
import { Stack } from "@/components/ui/Stack"
import { LANDING_MAX_WIDTH } from "@/lib/site"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Shaders",
  description:
    "Browse real-time WebGL shaders, customize colors and uniforms, or create your own procedural gradients and GLSL effects.",
}

function ShadersSkeleton() {
  return (
    <Stack gap="xl" className="pt-8 md:pt-14">
      <Stack align="center" gap="sm">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-4 w-72" />
      </Stack>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="gap-0 p-0">
            <CardContent className="p-0">
              <AspectRatio ratio={4 / 3}>
                <Skeleton className="size-full rounded-none" />
              </AspectRatio>
            </CardContent>
            <CardHeader className="gap-1.5 px-4 py-3">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-3 w-20" />
            </CardHeader>
          </Card>
        ))}
      </div>
    </Stack>
  )
}

export default function ShadersPage() {
  return (
    <Container
      render={<main id="content" />}
      size="full"
      padding="wide"
      className={cn("flex flex-1 flex-col pt-4 pb-16", LANDING_MAX_WIDTH)}
    >
      <Suspense fallback={<ShadersSkeleton />}>
        <ShadersWorkspace />
      </Suspense>
    </Container>
  )
}
