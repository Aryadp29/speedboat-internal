'use client';

import { useState } from 'react';
import { useActionState } from 'react';

import { LoaderCircle } from 'lucide-react';

import { FieldError, FormError } from '@/components/shared/form-feedback';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { INITIAL_FORM_STATE, type FormState } from '@/lib/form-state';

export interface AssignmentVesselOption {
  id: string;
  name: string;
  capacity: number;
}

export interface AssignmentUserOption {
  id: string;
  name: string;
  username: string;
}

type AssignmentAction = (state: FormState, formData: FormData) => Promise<FormState>;

interface VoyageAssignmentFormProps {
  action: AssignmentAction;
  voyageId: string;
  vessels: AssignmentVesselOption[];
  drivers: AssignmentUserOption[];
  crewMembers: AssignmentUserOption[];
  initialVesselId: string;
  initialDriverId: string;
  initialCrewIds: string[];
  initialRecorderId: string;
}

export function VoyageAssignmentForm({
  action,
  voyageId,
  vessels,
  drivers,
  crewMembers,
  initialVesselId,
  initialDriverId,
  initialCrewIds,
  initialRecorderId,
}: VoyageAssignmentFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    action,
    INITIAL_FORM_STATE,
  );
  const [selectedCrewIds, setSelectedCrewIds] = useState(initialCrewIds);
  const [recorderId, setRecorderId] = useState(initialRecorderId);
  const errors = state.fieldErrors ?? {};
  const selectedCrewMembers = crewMembers.filter((member) => selectedCrewIds.includes(member.id));

  function toggleCrew(userId: string, checked: boolean) {
    if (!checked && recorderId === userId) {
      setRecorderId('');
    }

    setSelectedCrewIds((current) => {
      if (checked) {
        return current.includes(userId) ? current : [...current, userId];
      }

      return current.filter((id) => id !== userId);
    });
  }

  return (
    <form action={formAction} noValidate className="space-y-6">
      <input type="hidden" name="voyageId" value={voyageId} />

      <FormError message={state.message} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="vesselId">Kapal</Label>
          <NativeSelect
            id="vesselId"
            name="vesselId"
            defaultValue={initialVesselId}
            disabled={isPending}
            aria-invalid={errors.vesselId ? true : undefined}
            aria-describedby={errors.vesselId ? 'vessel-error' : undefined}
            className="h-11"
          >
            <option value="">Pilih kapal aktif</option>
            {vessels.map((vessel) => (
              <option key={vessel.id} value={vessel.id}>
                {vessel.name} · {vessel.capacity} penumpang
              </option>
            ))}
          </NativeSelect>
          <FieldError id="vessel-error" message={errors.vesselId?.[0]} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="driverId">Sopir</Label>
          <NativeSelect
            id="driverId"
            name="driverId"
            defaultValue={initialDriverId}
            disabled={isPending}
            aria-invalid={errors.driverId ? true : undefined}
            aria-describedby={errors.driverId ? 'driver-error' : undefined}
            className="h-11"
          >
            <option value="">Pilih sopir aktif</option>
            {drivers.map((driver) => (
              <option key={driver.id} value={driver.id}>
                {driver.name} (@{driver.username})
              </option>
            ))}
          </NativeSelect>
          <FieldError id="driver-error" message={errors.driverId?.[0]} />
        </div>
      </div>

      <fieldset className="space-y-3" aria-describedby="crew-help">
        <div>
          <legend className="text-sm font-medium">ABK bertugas</legend>
          <p id="crew-help" className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Centang 2–3 ABK aktif, lalu pilih satu pencatat di bawah.
          </p>
        </div>

        <div className="space-y-2">
          {crewMembers.length === 0 ? (
            <p className="rounded-lg border border-dashed px-3 py-4 text-sm text-muted-foreground">
              Belum ada akun ABK aktif. Tambahkan atau aktifkan akun ABK terlebih dahulu.
            </p>
          ) : (
            crewMembers.map((member) => {
              const selected = selectedCrewIds.includes(member.id);

              return (
                <div
                  key={member.id}
                  className="flex min-h-12 items-center gap-3 rounded-lg border px-3 py-2"
                >
                  <input
                    id={`crew-${member.id}`}
                    type="checkbox"
                    name="crewIds"
                    value={member.id}
                    checked={selected}
                    disabled={isPending}
                    onChange={(event) => toggleCrew(member.id, event.target.checked)}
                    className="size-5 shrink-0 accent-primary"
                  />
                  <label
                    htmlFor={`crew-${member.id}`}
                    className="min-w-0 flex-1 cursor-pointer text-sm"
                  >
                    <span className="block truncate font-medium">{member.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      @{member.username}
                    </span>
                  </label>
                </div>
              );
            })
          )}
        </div>
        <FieldError id="crew-error" message={errors.crewIds?.[0]} />

        <div className="space-y-2">
          <Label htmlFor="recorderId">Pencatat</Label>
          <NativeSelect
            id="recorderId"
            name="recorderId"
            value={recorderId}
            disabled={isPending || selectedCrewIds.length === 0}
            onChange={(event) => setRecorderId(event.target.value)}
            aria-invalid={errors.recorderId ? true : undefined}
            aria-describedby={errors.recorderId ? 'recorder-error' : 'recorder-help'}
            className="h-11"
          >
            <option value="">
              {selectedCrewIds.length === 0 ? 'Pilih ABK terlebih dahulu' : 'Pilih pencatat'}
            </option>
            {selectedCrewMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} (@{member.username})
              </option>
            ))}
          </NativeSelect>
          <p id="recorder-help" className="text-xs leading-relaxed text-muted-foreground">
            Pencatat adalah ABK yang mengisi jumlah penumpang, BBM, dan pengeluaran.
          </p>
          <FieldError id="recorder-error" message={errors.recorderId?.[0]} />
        </div>
      </fieldset>

      <div className="flex justify-end border-t pt-5">
        <Button type="submit" size="lg" disabled={isPending} className="h-11 w-full sm:w-auto">
          {isPending ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Menyimpan...
            </>
          ) : (
            'Simpan penugasan'
          )}
        </Button>
      </div>
    </form>
  );
}
