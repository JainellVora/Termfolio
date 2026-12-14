import React from 'react';
import { AssessmentScheme } from '../types/academic';

interface AssessmentSchemeTableProps {
  scheme: AssessmentScheme;
}

export const AssessmentSchemeTable: React.FC<AssessmentSchemeTableProps> = ({
  scheme,
}) => {
  const thBase =
    'border border-black/[0.1] dark:border-white/[0.12] px-2 sm:px-3 py-2 sm:py-2.5 text-center font-semibold text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap';
  const tdBase =
    'border border-black/[0.1] dark:border-white/[0.12] px-2 sm:px-3 py-2.5 sm:py-3 text-center font-mono tabular-nums text-[12.5px] sm:text-[14px] font-medium text-[#18181B] dark:text-[#F4F4F5] whitespace-nowrap';

  const cellClass = (val: string, bold = false) =>
    `${tdBase} ${
      val === '-'
        ? 'text-[#8A8A93] dark:text-[#71717A]'
        : bold
          ? 'font-bold'
          : ''
    }`;

  return (
    <div className="p-3 sm:p-6 space-y-2">
      <p className="sm:hidden text-[11px] font-mono text-[#71717A] dark:text-[#A1A1AA]">
        Swipe horizontally to view full assessment table
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] sm:min-w-[760px] border-collapse text-[12px] sm:text-[13px] rounded-xl overflow-hidden">
        <thead>
          <tr className="bg-[#F4F4F7] dark:bg-[#1B1B24]">
            <th
              colSpan={13}
              className="border border-black/[0.1] dark:border-white/[0.12] px-4 py-2.5 text-center text-[14.5px] font-bold tracking-[-0.01em] text-[#18181B] dark:text-[#F4F4F5]"
            >
              Assessment Scheme
            </th>
          </tr>
          <tr className="bg-[#FAFAFC] dark:bg-[#15151C]">
            <th colSpan={5} className={thBase}>
              Theory
            </th>
            <th colSpan={2} rowSpan={2} className={`${thBase} align-middle`}>
              Tutorial
            </th>
            <th colSpan={4} className={thBase}>
              Practical
            </th>
            <th colSpan={2} rowSpan={2} className={`${thBase} align-middle`}>
              SLA
            </th>
          </tr>
          <tr className="bg-[#FAFAFC] dark:bg-[#15151C]">
            <th colSpan={2} className={thBase}>
              CIA
            </th>
            <th className={thBase}>ESE</th>
            <th colSpan={2} className={thBase}>
              Total
            </th>
            <th className={thBase}>CIAP</th>
            <th className={thBase}>ESEP</th>
            <th colSpan={2} className={thBase}>
              Total
            </th>
          </tr>
          <tr className="bg-[#F7F7FA] dark:bg-[#121218] text-[12px] text-[#52525B] dark:text-[#D4D4D8]">
            <th className={thBase}>MSE</th>
            <th className={thBase}>CCE</th>
            <th className={thBase}>Max</th>
            <th className={thBase}>Max</th>
            <th className={thBase}>Min</th>
            <th className={thBase}>Max</th>
            <th className={thBase}>Min</th>
            <th className={thBase}>Max</th>
            <th className={thBase}>Max</th>
            <th className={thBase}>Max</th>
            <th className={thBase}>Min</th>
            <th className={thBase}>Max</th>
            <th className={thBase}>Min</th>
          </tr>
        </thead>
        <tbody>
          <tr className="bg-white dark:bg-[#15151B]">
            <td className={cellClass(scheme.theory.cia.mse)}>{scheme.theory.cia.mse}</td>
            <td className={cellClass(scheme.theory.cia.cce)}>{scheme.theory.cia.cce}</td>
            <td className={cellClass(scheme.theory.ese.max)}>{scheme.theory.ese.max}</td>
            <td className={cellClass(scheme.theory.total.max, true)}>
              {scheme.theory.total.max}
            </td>
            <td className={cellClass(scheme.theory.total.min)}>{scheme.theory.total.min}</td>
            <td className={cellClass(scheme.tutorial.max)}>{scheme.tutorial.max}</td>
            <td className={cellClass(scheme.tutorial.min)}>{scheme.tutorial.min}</td>
            <td className={cellClass(scheme.practical.ciap.max)}>
              {scheme.practical.ciap.max}
            </td>
            <td className={cellClass(scheme.practical.esep.max)}>
              {scheme.practical.esep.max}
            </td>
            <td className={cellClass(scheme.practical.total.max, true)}>
              {scheme.practical.total.max}
            </td>
            <td className={cellClass(scheme.practical.total.min)}>
              {scheme.practical.total.min}
            </td>
            <td className={cellClass(scheme.sla.max, true)}>{scheme.sla.max}</td>
            <td className={cellClass(scheme.sla.min)}>{scheme.sla.min}</td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>
  );
};
