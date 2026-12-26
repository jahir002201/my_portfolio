'use client';

import Viewer from '../Viewer';
import { STATISTICS } from '../lib/statistics';

export default function List() {
  return <Viewer list={STATISTICS} />;
}
