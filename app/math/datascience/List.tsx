'use client';

import Viewer from '../Viewer';
import { DATASCIENCE } from '../lib/datascience';

export default function List() {
  return <Viewer list={DATASCIENCE} />;
}
