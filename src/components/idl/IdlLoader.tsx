'use client';

import { Tabs } from '@/components/ui/Tabs';
import { IdlUploader } from './IdlUploader';
import { IdlFetcher } from './IdlFetcher';
import { IdlPaster } from './IdlPaster';
import { AnchorIdl } from '@/types/idl';
import {
  ArrowUpTrayIcon,
  CloudArrowDownIcon,
  ClipboardDocumentIcon,
} from '@heroicons/react/24/outline';

interface Props {
  onIdlLoaded: (idl: AnchorIdl, address: string) => void;
}

export function IdlLoader({ onIdlLoaded }: Props) {
  const tabs = [
    {
      label: 'Upload',
      icon: <ArrowUpTrayIcon className="w-4 h-4" />,
      content: <IdlUploader onIdlLoaded={onIdlLoaded} />,
    },
    {
      label: 'Fetch',
      icon: <CloudArrowDownIcon className="w-4 h-4" />,
      content: <IdlFetcher onIdlLoaded={onIdlLoaded} />,
    },
    {
      label: 'Paste',
      icon: <ClipboardDocumentIcon className="w-4 h-4" />,
      content: <IdlPaster onIdlLoaded={onIdlLoaded} />,
    },
  ];

  return <Tabs items={tabs} defaultIndex={1} />;
}
