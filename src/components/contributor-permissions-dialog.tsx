"use client";

import { useState, type ReactElement } from "react";
import { ShieldCheck } from "lucide-react";
import { api } from "@/lib/trpc/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CONTRIBUTOR_PERMISSIONS,
  CONTRIBUTOR_PERMISSION_DETAILS,
  type ContributorPermission,
} from "@/types/contributor-permission";

type ContributorPermissionsDialogProps = {
  budgieId: string;
  contributorId: string;
  contributorName: string;
  permissions: readonly ContributorPermission[];
};

export function ContributorPermissionsDialog({
  budgieId,
  contributorId,
  contributorName,
  permissions,
}: ContributorPermissionsDialogProps): ReactElement {
  const utils = api.useUtils();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedPermissions, setSelectedPermissions] = useState<
    ContributorPermission[]
  >([...permissions]);

  const updateMutation = api.contributor.updatePermissions.useMutation({
    onSuccess: () => {
      void utils.contributor.list.invalidate({ budgieId });
      setIsOpen(false);
    },
  });

  const handleOpenChange = (open: boolean): void => {
    setIsOpen(open);
    if (!open) {
      return;
    }
    // Start from the saved permissions each time so abandoned edits don't linger.
    setSelectedPermissions([...permissions]);
    updateMutation.reset();
  };

  const handleToggle = (
    permission: ContributorPermission,
    isChecked: boolean
  ): void => {
    setSelectedPermissions((current) =>
      isChecked
        ? [...current, permission]
        : current.filter((existing) => existing !== permission)
    );
  };

  const handleSave = (): void => {
    updateMutation.mutate({
      budgieId,
      contributorId,
      permissions: selectedPermissions,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0 text-muted-foreground hover:text-primary"
          aria-label={`Edit permissions for ${contributorName}`}
          title={`Edit permissions for ${contributorName}`}
        >
          <ShieldCheck className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Permissions for {contributorName}</DialogTitle>
          <DialogDescription>
            Choose what {contributorName} can change in this budgie. They can
            always view everything.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-3">
          {CONTRIBUTOR_PERMISSIONS.map((permission) => {
            const checkboxId = `${contributorId}-${permission}`;
            const details = CONTRIBUTOR_PERMISSION_DETAILS[permission];
            return (
              <li key={permission} className="flex items-start gap-3">
                <Checkbox
                  id={checkboxId}
                  checked={selectedPermissions.includes(permission)}
                  onCheckedChange={(checked) =>
                    handleToggle(permission, checked === true)
                  }
                  disabled={updateMutation.isPending}
                  className="mt-0.5"
                />
                <div className="grid gap-1">
                  <Label htmlFor={checkboxId}>{details.label}</Label>
                  <p className="text-sm text-muted-foreground">
                    {details.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        {updateMutation.error && (
          <p className="text-sm text-destructive">
            {updateMutation.error.message}
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={updateMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSave}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? "Saving…" : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
