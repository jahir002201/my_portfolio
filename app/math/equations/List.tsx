'use client';

import Viewer from '../Viewer';
import { EQUATIONS } from '../lib/equations';

export default function List() {
  return <Viewer list={EQUATIONS} />;
}
