import React from 'react';
import {Composition} from 'remotion';
import {AutoEdit, calcMeta, Plan} from './AutoEdit';
const demo: Plan = {total: 3, segs: [], visuals: [{t: 'hook', a: 0, b: 2.5, text: 'টেমপ্লেট ঠিক আছে'}], end: null};
export const Root: React.FC = () => (
  <Composition id="AutoEdit" component={AutoEdit} durationInFrames={90} fps={30} width={1080} height={1920} defaultProps={demo} calculateMetadata={calcMeta} />
);
