'use client';

import Viewer from '../Viewer';
import { TOP10 } from '../lib/top10';

export default function List() {
  return <Viewer list={TOP10} />;
}
