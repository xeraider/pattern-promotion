import { notFound } from "next/navigation";
import CopyList from "@/components/CopyList/CopyList";
import DressForm from "@/components/DressForm/DressForm";
import ResetOnLeave from "@/components/ResetOnLeave/ResetOnLeave";
import WorkflowCard from "@/components/WorkflowCard/WorkflowCard";
import { getDressForAdmin, suggestSku } from "@/lib/dresses";

export async function NewDress() {
  const suggestedSku = await suggestSku();

  return (
    <WorkflowCard
      backLabel="Back to stock"
      backHref="/admin/stock"
      section="Stock"
      title="Add rental item"
      description="Add a dress and the copies you own. It appears on the site when you save."
    >
      <ResetOnLeave>
        <DressForm suggestedSku={suggestedSku} />
      </ResetOnLeave>
    </WorkflowCard>
  );
}

// `params` is a promise, so it's read here, inside the page's Suspense.
export async function EditDress({ params }) {
  const { slug } = await params;
  const dress = await getDressForAdmin(slug);
  if (!dress) notFound();

  return (
    <WorkflowCard
      backLabel="Back to stock"
      backHref="/admin/stock"
      section="Stock"
      title={dress.name}
      description="Change the copies you own, or how this item appears on the site."
    >
      <ResetOnLeave>
        <CopyList slug={slug} copies={dress.copies} />
        <DressForm dress={dress} />
      </ResetOnLeave>
    </WorkflowCard>
  );
}
