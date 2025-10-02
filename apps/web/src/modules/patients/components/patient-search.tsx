'use client';

// Removed unused imports
import { Patient, usePatients } from '@/modules/patients/hooks/use-patients';
import {
  InlineSearchableSelect,
  InlineSearchableSelectItem,
} from '@/components/ui/inline-searchable-select';

interface PatientSearchProps {
  onSelect: (patient: Patient) => void;
  selectedPatient?: Patient;
  excludeId?: string;
  placeholder?: string;
  className?: string;
  width?: string;
}

export function PatientSearch({
  onSelect,
  selectedPatient,
  excludeId,
  placeholder = 'Search patients...',
  className,
  width: _width = 'w-full',
}: PatientSearchProps) {
  // Use the existing usePatients hook with search functionality
  const { data: patientsResponse, isLoading } = usePatients({
    search: '', // Load all patients for better search experience
    limit: 100,
  });

  const allPatients = patientsResponse?.data || [];

  // Filter out excluded patient if provided
  const filteredPatients = excludeId
    ? allPatients.filter((patient) => patient.id !== excludeId)
    : allPatients;

  // Create inline searchable select items from patients
  const items: InlineSearchableSelectItem[] = filteredPatients.map(
    (patient) => {
      const nameAndId = `${patient.firstName} ${patient.lastName}`;
      const displayLabel = `${nameAndId}${patient.patientId ? ` (${patient.patientId})` : ''}${patient.phoneNumber ? ` • ${patient.phoneNumber}` : ''}`;

      return {
        value: patient.id,
        label: displayLabel,
      };
    },
  );

  const handleValueChange = (value: string) => {
    if (value) {
      const selectedPatient = filteredPatients.find((p) => p.id === value);
      if (selectedPatient) {
        onSelect(selectedPatient);
      }
    } else {
      // Clear selection - pass null/undefined patient
      onSelect(null as any);
    }
  };

  // Find the current selected value
  const selectedValue = selectedPatient?.id || '';

  // Create display label for selected item
  const selectedDisplayLabel = selectedPatient
    ? `${selectedPatient.firstName} ${selectedPatient.lastName}${selectedPatient.patientId ? ` (${selectedPatient.patientId})` : ''}${selectedPatient.phoneNumber ? ` • ${selectedPatient.phoneNumber}` : ''}`
    : '';

  return (
    <InlineSearchableSelect
      items={items}
      value={selectedValue}
      onValueChange={handleValueChange}
      placeholder={isLoading ? 'Loading patients...' : placeholder}
      searchPlaceholder="Type to search by name, ID, or phone..."
      emptyText={isLoading ? 'Loading...' : 'No patients found.'}
      className={className}
      disabled={isLoading}
      selectedDisplayLabel={selectedDisplayLabel}
    />
  );
}
