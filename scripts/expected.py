# Independent re-implementation of the workbook's Excel formulas (with the sheet-name bug fixed).
import json, itertools
tiers={"Bank Cheques":1,"Bank Documents":1,"ID Cards":1,"KYC Documents":1,"Invoice":2,"Bill of Lading":2,"Packing List":2,"Purchase Order":2,"Contract":3,"P&L Statements":3,"Cashflow Statements":3}
P={"tier1|single":[25000,.07,.06,.05,.04,.03],"tier1|multi":[18000,.05,.04,.03,.02,.01],"tier2|single":[36000,.09,.08,.07,.05,.04],"tier2|multi":[27000,.07,.06,.05,.04,.03],"tier3|single":[54000,.15,.14,.13,.12,.11]}
out=[]
for d,m,v,s in itertools.product(tiers,["single","multi"],[3000,6000,10000,20000,36000,60000,90000,120000,200000,300000,500000,750000,1000000],[5000,30000,73000,200000]):
    inp=dict(docType=d,model=m,volume=v,salary=s)
    if tiers[d]==3 and m=="multi": out.append(dict(input=inp,expected=None)); continue
    f,r1,r2,r3,r4,r5=P[f"tier{tiers[d]}|{m}"]
    res=v/30000; man=res*s
    ann=f+max(min(v,120000)-36000,0)*r1+max(min(v,300000)-120000,0)*r2+max(min(v,500000)-300000,0)*r3+max(min(v,1000000)-500000,0)*r4+max(v-1000000,0)*r5
    mc=ann/12; net=man-mc
    import math
    out.append(dict(input=inp,expected=dict(resources=res,monthlyManualCost=man,annualCost=ann,monthlyCost=mc,netMonthlySavings=net,annualSavings=net*12,equivalentResources=math.ceil(res),paybackMonths=round(mc/man*10+1e-9)/10 if man>0 else 0)))
json.dump(out,open("scripts/expected.json","w"))
print(len(out))
