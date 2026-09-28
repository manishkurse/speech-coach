export function scoreBand(score: number | null): 'focus' | 'building' | 'strong' | 'unrated' {
 if(score===null)return 'unrated';
 if(score<=4)return 'focus';
 if(score<=7)return 'building';
 return 'strong';
}
export function scoreLabel(score: number | null): string {
 switch(scoreBand(score)){
  case 'focus': return 'Needs focus';
  case 'building': return 'Developing';
  case 'strong': return 'Strong';
  default: return 'Not rated';
 }
}
