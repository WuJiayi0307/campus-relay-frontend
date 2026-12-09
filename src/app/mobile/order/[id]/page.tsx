import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchTask } from "@/lib/fetch-task";
import MobileOrderDetail from "./detail";

export default function MobileOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="m-shell min-h-[100svh] bg-[#f6f6f6]" />}>
      <Resolver params={params} />
    </Suspense>
  );
}

/**
 * params 的读取必须发生在 Suspense 边界内部，
 * 否则 Next.js 会在预渲染 / 导航时提示 URL data 访问越界。
 */
async function Resolver({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = await fetchTask(id);
  if (!task) notFound();
  return <MobileOrderDetail task={task} />;
}
