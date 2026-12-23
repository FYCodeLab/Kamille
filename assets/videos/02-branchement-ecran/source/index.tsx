import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame, useVideoConfig} from 'remotion';
const {scene} = require('./scene.cjs');
export const K1000 = () => {const frame=useCurrentFrame(); const {fps}=useVideoConfig(); return <AbsoluteFill><div style={{width:'100%',height:'100%'}} dangerouslySetInnerHTML={{__html:scene(frame/fps)}}/></AbsoluteFill>};
const Root=()=> <Composition id="BranchementK1000" component={K1000} durationInFrames={1110} fps={30} width={720} height={540}/>;
registerRoot(Root);
